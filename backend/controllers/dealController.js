const Deal = require('../models/Deal');
const asyncHandler = require('../utils/asyncHandler');

const listActiveDeals = asyncHandler(async (_req, res) => {
  const now = new Date();
  const deals = await Deal.find({
    isActive: true,
    startsAt: { $lte: now },
    endsAt: { $gt: now },
  })
    .select('title code description discountType discountValue startsAt endsAt')
    .sort({ endsAt: 1, title: 1 })
    .lean();

  res.status(200).json({
    success: true,
    count: deals.length,
    data: { deals },
  });
});

module.exports = { listActiveDeals };
