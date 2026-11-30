const crypto = require('crypto');
const Pizza = require('../models/Pizza');
const InventoryItem = require('../models/InventoryItem');
const Order = require('../models/Order');
const { ORDER_STATUSES } = Order;
const AppError = require('../utils/appError');
const asyncHandler = require('../utils/asyncHandler');
const { getRazorpayInstance } = require('../config/razorpay');
const {
  aggregateRequiredIngredients,
  validateStockAvailability,
  deductStockForOrder,
  checkAndNotifyLowStock,
} = require('../utils/stockService');
const { sendOrderConfirmationEmail } = require('../utils/emailService');
const {
  orderBus,
  ORDER_EVENTS,
  emitOrderCreated,
  emitOrderStatusUpdated,
} = require('../utils/realtimeEmitter');
const {
  assertPlainString,
  assertValidObjectId,
  assertPositiveInteger,
} = require('../middleware/validateMiddleware');

const VALID_SIZES = ['small', 'medium', 'large'];
const SIZE_MULTIPLIERS = {
  small: 0.85,
  medium: 1.0,
  large: 1.3,
};

const roundCurrency = (val) => Math.round((val + Number.EPSILON) * 100) / 100;

/**
 * Resolves and validates raw cart items strictly from MongoDB records (never trusts client prices).
 */
const buildResolvedOrderItems = async (rawItems) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new AppError('Order must contain at least one pizza item.', 400);
  }
  if (rawItems.length > 25) {
    throw new AppError('Maximum 25 distinct line items per order.', 400);
  }

  const resolvedItems = [];

  for (const raw of rawItems) {
    if (!raw || typeof raw !== 'object') {
      throw new AppError('Invalid order item format.', 400);
    }

    const itemType = raw.itemType;
    const size = VALID_SIZES.includes(raw.size) ? raw.size : 'medium';
    const quantity = assertPositiveInteger(raw.quantity ?? 1, 'Item quantity', { max: 50 });

    if (itemType === 'premade') {
      assertValidObjectId(raw.pizzaId, 'pizzaId');

      const pizza = await Pizza.findById(raw.pizzaId)
        .populate('defaultIngredients.base')
        .populate('defaultIngredients.sauce')
        .populate('defaultIngredients.cheese')
        .populate('defaultIngredients.vegetables');

      if (!pizza) {
        throw new AppError(`Pizza (${raw.pizzaId}) not found.`, 404);
      }
      if (!pizza.isAvailable) {
        throw new AppError(`Pizza "${pizza.name}" is currently unavailable.`, 400);
      }

      const unitPrice = roundCurrency(Number(pizza.prices[size]));
      const subtotal = roundCurrency(unitPrice * quantity);

      const snapshotIng = (doc) =>
        doc ? { item: doc._id, name: doc.name, price: doc.price } : null;

      resolvedItems.push({
        itemType: 'premade',
        pizza: pizza._id,
        name: pizza.name,
        size,
        quantity,
        unitPrice,
        subtotal,
        ingredients: {
          base: snapshotIng(pizza.defaultIngredients?.base),
          sauce: snapshotIng(pizza.defaultIngredients?.sauce),
          cheese: snapshotIng(pizza.defaultIngredients?.cheese),
          vegetables: Array.isArray(pizza.defaultIngredients?.vegetables)
            ? pizza.defaultIngredients.vegetables.map(snapshotIng).filter(Boolean)
            : [],
        },
      });
    } else if (itemType === 'custom') {
      assertValidObjectId(raw.baseId, 'baseId');
      assertValidObjectId(raw.sauceId, 'sauceId');
      assertValidObjectId(raw.cheeseId, 'cheeseId');

      const vegIds = Array.isArray(raw.vegetableIds) ? [...new Set(raw.vegetableIds)] : [];
      for (const vId of vegIds) {
        assertValidObjectId(vId, 'vegetableId');
      }

      const [baseDoc, sauceDoc, cheeseDoc, vegDocs] = await Promise.all([
        InventoryItem.findById(raw.baseId),
        InventoryItem.findById(raw.sauceId),
        InventoryItem.findById(raw.cheeseId),
        vegIds.length > 0 ? InventoryItem.find({ _id: { $in: vegIds } }) : Promise.resolve([]),
      ]);

      if (!baseDoc || baseDoc.category !== 'base') {
        throw new AppError('Invalid pizza base selected.', 400);
      }
      if (!sauceDoc || sauceDoc.category !== 'sauce') {
        throw new AppError('Invalid pizza sauce selected.', 400);
      }
      if (!cheeseDoc || cheeseDoc.category !== 'cheese') {
        throw new AppError('Invalid cheese type selected.', 400);
      }
      if (vegDocs.length !== vegIds.length || vegDocs.some((v) => v.category !== 'vegetable')) {
        throw new AppError('One or more selected vegetables are invalid.', 400);
      }

      const baseSum =
        baseDoc.price +
        sauceDoc.price +
        cheeseDoc.price +
        vegDocs.reduce((sum, v) => sum + v.price, 0);

      const unitPrice = roundCurrency(baseSum * SIZE_MULTIPLIERS[size]);
      const subtotal = roundCurrency(unitPrice * quantity);

      const customName =
        typeof raw.name === 'string' && raw.name.trim()
          ? raw.name.trim().slice(0, 80)
          : `Custom ${baseDoc.name} Pizza`;

      resolvedItems.push({
        itemType: 'custom',
        pizza: null,
        name: customName,
        size,
        quantity,
        unitPrice,
        subtotal,
        ingredients: {
          base: { item: baseDoc._id, name: baseDoc.name, price: baseDoc.price },
          sauce: { item: sauceDoc._id, name: sauceDoc.name, price: sauceDoc.price },
          cheese: { item: cheeseDoc._id, name: cheeseDoc.name, price: cheeseDoc.price },
          vegetables: vegDocs.map((v) => ({ item: v._id, name: v.name, price: v.price })),
        },
      });
    } else {
      throw new AppError('itemType must be either "premade" or "custom".', 400);
    }
  }

  return resolvedItems;
};

const computeOrderPricing = (resolvedItems) => {
  const subtotal = roundCurrency(resolvedItems.reduce((sum, item) => sum + item.subtotal, 0));
  const tax = roundCurrency(subtotal * 0.05); // 5% GST
  const deliveryFee = subtotal >= 500 ? 0 : 40;
  const totalAmount = roundCurrency(subtotal + tax + deliveryFee);

  return { subtotal, tax, deliveryFee, totalAmount };
};

const validateDeliveryAddress = (addressInput) => {
  if (!addressInput || typeof addressInput !== 'object') {
    throw new AppError('Delivery address is required.', 400);
  }

  return {
    street: assertPlainString(addressInput.street, 'Street address', { minLen: 3, maxLen: 200 }),
    city: assertPlainString(addressInput.city, 'City', { minLen: 2, maxLen: 80 }),
    state: assertPlainString(addressInput.state || '', 'State', { required: false, maxLen: 80 }),
    postalCode: assertPlainString(addressInput.postalCode, 'Postal code', { minLen: 3, maxLen: 20 }),
    phone: assertPlainString(addressInput.phone, 'Contact phone', { minLen: 7, maxLen: 20 }),
  };
};

/**
 * POST /api/orders/preview
 * Computes authoritative order summary & checks stock availability before payment.
 */
const previewOrderSummary = asyncHandler(async (req, res) => {
  const resolvedItems = await buildResolvedOrderItems(req.body.items);
  const requiredMap = aggregateRequiredIngredients(resolvedItems);
  await validateStockAvailability(requiredMap);

  const pricing = computeOrderPricing(resolvedItems);

  res.status(200).json({
    success: true,
    data: {
      items: resolvedItems,
      pricing,
    },
  });
});

/**
 * POST /api/orders/create
 * Validates items + stock, calculates totals server-side, creates Razorpay test-mode order,
 * and persists a pending Order document.
 */
const createOrder = asyncHandler(async (req, res) => {
  const resolvedItems = await buildResolvedOrderItems(req.body.items);
  const deliveryAddress = validateDeliveryAddress(req.body.deliveryAddress);
  const notes = assertPlainString(req.body.notes || '', 'Order notes', {
    required: false,
    maxLen: 300,
  });

  const requiredMap = aggregateRequiredIngredients(resolvedItems);
  await validateStockAvailability(requiredMap);

  const pricing = computeOrderPricing(resolvedItems);
  const amountInPaise = Math.round(pricing.totalAmount * 100);

  if (amountInPaise < 100) {
    throw new AppError('Order total must be at least INR 1.00.', 400);
  }

  const order = new Order({
    user: req.user._id,
    items: resolvedItems,
    pricing,
    deliveryAddress,
    notes,
    payment: {
      method: 'razorpay',
      status: 'pending',
    },
    status: 'Order Received',
    statusHistory: [
      {
        status: 'Order Received',
        updatedAt: new Date(),
        updatedBy: req.user._id,
        note: 'Order initialized awaiting payment verification',
      },
    ],
  });

  const razorpay = getRazorpayInstance();
  const razorpayOrder = await razorpay.orders.create({
    amount: amountInPaise,
    currency: 'INR',
    receipt: order.orderNumber,
    notes: {
      orderNumber: order.orderNumber,
      userId: req.user._id.toString(),
    },
  });

  order.payment.razorpayOrderId = razorpayOrder.id;
  await order.save();

  res.status(201).json({
    success: true,
    message: 'Order created. Complete Razorpay test payment to confirm.',
    data: {
      order,
      razorpayOrder: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        receipt: razorpayOrder.receipt,
      },
      keyId: process.env.RAZORPAY_KEY_ID,
    },
  });
});

/**
 * POST /api/orders/verify-payment
 * Verifies Razorpay HMAC-SHA256 signature, marks order paid, atomically deducts stock,
 * and triggers low-stock check + confirmation email.
 */
const verifyPayment = asyncHandler(async (req, res) => {
  const razorpayOrderId = assertPlainString(req.body.razorpay_order_id, 'razorpay_order_id');
  const razorpayPaymentId = assertPlainString(req.body.razorpay_payment_id, 'razorpay_payment_id');
  const razorpaySignature = assertPlainString(req.body.razorpay_signature, 'razorpay_signature');

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    throw new AppError('Razorpay secret is not configured on the server.', 503);
  }

  const order = await Order.findOne({ 'payment.razorpayOrderId': razorpayOrderId });
  if (!order) {
    throw new AppError('Order matching this Razorpay order ID was not found.', 404);
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to verify payment for this order.', 403);
  }

  // Idempotent return if already verified
  if (order.payment.status === 'paid' && order.stockDeducted) {
    return res.status(200).json({
      success: true,
      message: 'Payment already verified and order confirmed.',
      data: { order },
    });
  }

  // Verify Razorpay signature using timing-safe comparison
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const sigBuf = Buffer.from(razorpaySignature, 'utf8');
  const expectedBuf = Buffer.from(expectedSignature, 'utf8');

  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    order.payment.status = 'failed';
    await order.save();
    throw new AppError('Razorpay payment signature verification failed.', 400);
  }

  // Deduct inventory atomically before marking order paid
  await deductStockForOrder(order.items);

  order.payment.status = 'paid';
  order.payment.razorpayPaymentId = razorpayPaymentId;
  order.payment.razorpaySignature = razorpaySignature;
  order.payment.paidAt = new Date();
  order.stockDeducted = true;
  order.status = 'Order Received';
  order.statusHistory.push({
    status: 'Order Received',
    updatedAt: new Date(),
    updatedBy: req.user._id,
    note: 'Payment verified via Razorpay',
  });

  await order.save();

  emitOrderCreated(order);

  // Run low-stock alert check & customer confirmation email asynchronously
  checkAndNotifyLowStock().catch((err) => {
    console.error('[Post-Order Low-Stock Check Error]', err.message);
  });

  sendOrderConfirmationEmail({
    to: req.user.email,
    name: req.user.name,
    order,
  }).catch((err) => {
    console.error('[Order Confirmation Email Error]', err.message);
  });

  return res.status(200).json({
    success: true,
    message: 'Payment verified and order confirmed!',
    data: { order },
  });
});

/**
 * GET /api/orders/my-orders (User)
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const includePending = req.query.includePending === 'true';
  const filter = { user: req.user._id };

  if (!includePending) {
    filter['payment.status'] = 'paid';
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: { orders },
  });
});

/**
 * GET /api/orders/:id (User owner or Admin)
 */
const getOrderById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'order ID');

  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to view this order.', 403);
  }

  res.status(200).json({
    success: true,
    data: { order },
  });
});

/**
 * GET /api/orders/:id/stream (SSE endpoint for real-time order status updates)
 */
const streamOrderStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'order ID');

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to subscribe to this order.', 403);
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (eventName, payload) => {
    res.write(`event: ${eventName}\n`);
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  sendEvent('status', {
    orderId: order._id.toString(),
    orderNumber: order.orderNumber,
    status: order.status,
    statusHistory: order.statusHistory,
    updatedAt: order.updatedAt,
  });

  const onStatusUpdated = (payload) => {
    if (payload.orderId === order._id.toString()) {
      sendEvent('status', payload);
    }
  };

  orderBus.on(ORDER_EVENTS.STATUS_UPDATED, onStatusUpdated);

  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    orderBus.off(ORDER_EVENTS.STATUS_UPDATED, onStatusUpdated);
  });
});

/**
 * GET /api/orders (Admin only)
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const { status, paymentStatus, search, page = 1, limit = 25 } = req.query;
  const filter = {};

  if (typeof status === 'string' && status.trim()) {
    if (!ORDER_STATUSES.includes(status.trim())) {
      throw new AppError(`Invalid order status. Allowed: ${ORDER_STATUSES.join(', ')}`, 400);
    }
    filter.status = status.trim();
  }

  if (typeof paymentStatus === 'string' && paymentStatus.trim()) {
    filter['payment.status'] = paymentStatus.trim();
  } else {
    filter['payment.status'] = 'paid';
  }

  if (typeof search === 'string' && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.orderNumber = { $regex: escaped, $options: 'i' };
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: orders.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    data: { orders },
  });
});

/**
 * PATCH /api/orders/:id/status (Admin only)
 * Updates order status (Order Received -> In Kitchen -> Sent to Delivery -> Delivered)
 * and broadcasts the update via realtimeEmitter.
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'order ID');

  const nextStatus = assertPlainString(req.body.status, 'status');
  if (!ORDER_STATUSES.includes(nextStatus)) {
    throw new AppError(`Invalid status. Allowed: ${ORDER_STATUSES.join(', ')}`, 400);
  }

  const note = assertPlainString(req.body.note || '', 'note', { required: false, maxLen: 200 });

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (order.payment.status !== 'paid' && nextStatus !== 'Cancelled') {
    throw new AppError('Cannot advance order status before payment is verified.', 400);
  }

  order.status = nextStatus;
  order.statusHistory.push({
    status: nextStatus,
    updatedAt: new Date(),
    updatedBy: req.user._id,
    note,
  });

  await order.save();

  emitOrderStatusUpdated(order);

  res.status(200).json({
    success: true,
    message: `Order status updated to "${nextStatus}".`,
    data: { order },
  });
});

module.exports = {
  previewOrderSummary,
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrderById,
  streamOrderStatus,
  getAllOrders,
  updateOrderStatus,
};
