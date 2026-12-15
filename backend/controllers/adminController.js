const User = require('../models/User');
const Order = require('../models/Order');
const Deal = require('../models/Deal');
const AppError = require('../utils/appError');
const asyncHandler = require('../utils/asyncHandler');
const {
  assertPlainString,
  assertValidObjectId,
  assertNonNegativeNumber,
} = require('../middleware/validateMiddleware');

const parseDate = (value, fieldName, fallback) => {
  if (value === undefined && fallback) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError(`${fieldName} must be a valid date.`, 400);
  }
  return date;
};

const validateDealFields = (input, existing = {}) => {
  const title =
    input.title === undefined
      ? existing.title
      : assertPlainString(input.title, 'Deal title', { minLen: 3, maxLen: 100 });
  const code =
    input.code === undefined
      ? existing.code
      : assertPlainString(input.code, 'Deal code', { minLen: 3, maxLen: 24 }).toUpperCase();
  const description =
    input.description === undefined
      ? existing.description
      : assertPlainString(input.description, 'Deal description', { minLen: 5, maxLen: 300 });
  const discountType = input.discountType === undefined ? existing.discountType : input.discountType;
  if (!['percent', 'fixed'].includes(discountType)) {
    throw new AppError('Discount type must be percent or fixed.', 400);
  }

  const discountValue =
    input.discountValue === undefined
      ? existing.discountValue
      : assertNonNegativeNumber(input.discountValue, 'Discount value');
  if (discountValue <= 0 || (discountType === 'percent' && discountValue > 100)) {
    throw new AppError('Discount value must be positive; percentage discounts cannot exceed 100.', 400);
  }
  if (!/^[A-Z0-9-]+$/.test(code)) {
    throw new AppError('Deal code may contain only letters, numbers, and hyphens.', 400);
  }

  const startsAt =
    input.startsAt === undefined
      ? existing.startsAt || new Date()
      : parseDate(input.startsAt, 'Start date');
  const endsAt =
    input.endsAt === undefined
      ? existing.endsAt
      : parseDate(input.endsAt, 'End date');
  if (!endsAt || endsAt <= startsAt) {
    throw new AppError('Deal end date must be after its start date.', 400);
  }

  return { title, code, description, discountType, discountValue, startsAt, endsAt };
};

const handleDuplicateDealCode = (error) => {
  if (error && error.code === 11000) {
    throw new AppError('A deal with this code already exists.', 409);
  }
  throw error;
};

const getAdminCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const filter = { role: 'user' };
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { email: { $regex: escaped, $options: 'i' } },
      { phone: { $regex: escaped, $options: 'i' } },
    ];
  }

  const [customers, total] = await Promise.all([
    User.find(filter)
      .select('name email phone isVerified createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);
  const customerIds = customers.map((customer) => customer._id);
  const orderStats = customerIds.length
    ? await Order.aggregate([
        { $match: { user: { $in: customerIds }, 'payment.status': 'paid' } },
        {
          $group: {
            _id: '$user',
            orderCount: { $sum: 1 },
            totalSpent: { $sum: '$pricing.totalAmount' },
            lastOrderAt: { $max: '$createdAt' },
          },
        },
      ])
    : [];
  const statsByCustomer = new Map(orderStats.map((stats) => [String(stats._id), stats]));

  res.status(200).json({
    success: true,
    count: customers.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: {
      customers: customers.map((customer) => {
        const stats = statsByCustomer.get(String(customer._id));
        return {
          ...customer,
          orderCount: stats?.orderCount || 0,
          totalSpent: stats?.totalSpent || 0,
          lastOrderAt: stats?.lastOrderAt || null,
        };
      }),
    },
  });
});

const listDeals = asyncHandler(async (req, res) => {
  const deals = await Deal.find().sort({ createdAt: -1 }).lean();
  res.status(200).json({ success: true, count: deals.length, data: { deals } });
});

const createDeal = asyncHandler(async (req, res) => {
  const fields = validateDealFields(req.body);
  try {
    const deal = await Deal.create({
      ...fields,
      isActive: req.body.isActive === undefined ? true : req.body.isActive === true,
    });
    res.status(201).json({
      success: true,
      message: 'Deal created successfully.',
      data: { deal },
    });
  } catch (error) {
    handleDuplicateDealCode(error);
  }
});

const updateDeal = asyncHandler(async (req, res) => {
  const id = assertValidObjectId(req.params.id, 'deal ID');
  const deal = await Deal.findById(id);
  if (!deal) throw new AppError('Deal not found.', 404);

  Object.assign(deal, validateDealFields(req.body, deal));
  if (req.body.isActive !== undefined) {
    if (typeof req.body.isActive !== 'boolean') {
      throw new AppError('Deal active status must be a boolean.', 400);
    }
    deal.isActive = req.body.isActive;
  }

  try {
    await deal.save();
  } catch (error) {
    handleDuplicateDealCode(error);
  }
  res.status(200).json({
    success: true,
    message: 'Deal updated successfully.',
    data: { deal },
  });
});

const deleteDeal = asyncHandler(async (req, res) => {
  const id = assertValidObjectId(req.params.id, 'deal ID');
  const deal = await Deal.findByIdAndDelete(id);
  if (!deal) throw new AppError('Deal not found.', 404);
  res.status(200).json({ success: true, message: 'Deal deleted successfully.' });
});

module.exports = {
  getAdminCustomers,
  listDeals,
  createDeal,
  updateDeal,
  deleteDeal,
};
