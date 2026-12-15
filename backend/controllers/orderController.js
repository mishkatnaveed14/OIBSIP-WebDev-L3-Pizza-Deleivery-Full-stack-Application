const mongoose = require('mongoose');
const Pizza = require('../models/Pizza');
const InventoryItem = require('../models/InventoryItem');
const Order = require('../models/Order');
const Deal = require('../models/Deal');
const { ORDER_STATUSES } = Order;
const User = require('../models/User');
const AppError = require('../utils/appError');
const asyncHandler = require('../utils/asyncHandler');
const { getStripeInstance } = require('../config/stripe');
const {
  aggregateRequiredIngredients,
  validateStockAvailability,
  deductStockForOrder,
  restoreStockForOrder,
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
const CUSTOMER_CANCELLABLE_STATUSES = ['Order Received', 'In Kitchen'];
const SIZE_MULTIPLIERS = {
  small: 0.85,
  medium: 1.0,
  large: 1.3,
};

const roundCurrency = (val) => Math.round((val + Number.EPSILON) * 100) / 100;

const getStripeCurrency = () =>
  (process.env.STRIPE_CURRENCY || 'inr').trim().toLowerCase();

const getAllowedClientOrigins = () =>
  (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:3000')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const resolveSafeRedirectUrl = (candidateUrl, fallbackUrl) => {
  if (typeof candidateUrl !== 'string' || !candidateUrl.trim()) {
    return fallbackUrl;
  }

  try {
    const parsed = new URL(candidateUrl.trim());
    const allowedOrigins = getAllowedClientOrigins();
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      allowedOrigins.includes(parsed.origin)
    ) {
      return candidateUrl.trim();
    }
  } catch {
    // Fall back safely if malformed
  }

  return fallbackUrl;
};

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

const resolveActiveDeal = async (rawCode) => {
  if (rawCode === undefined || rawCode === null) return null;
  if (typeof rawCode !== 'string') {
    throw new AppError('Deal code must be a string.', 400);
  }
  const normalizedCode = rawCode.trim();
  if (!normalizedCode) return null;

  const code = assertPlainString(normalizedCode, 'Deal code', {
    minLen: 3,
    maxLen: 24,
  }).toUpperCase();
  if (!/^[A-Z0-9-]+$/.test(code)) {
    throw new AppError('Deal code may contain only letters, numbers, and hyphens.', 400);
  }

  const now = new Date();
  const deal = await Deal.findOne({
    code,
    isActive: true,
    startsAt: { $lte: now },
    endsAt: { $gt: now },
  });
  if (!deal) {
    throw new AppError('That deal code is invalid, inactive, or expired.', 400);
  }
  return deal;
};

const getDealSummary = (deal, discount) =>
  deal
    ? {
        title: deal.title,
        code: deal.code,
        discountType: deal.discountType,
        discountValue: deal.discountValue,
        discountAmount: discount,
      }
    : null;

const computeOrderPricing = (resolvedItems, deal = null) => {
  const subtotal = roundCurrency(resolvedItems.reduce((sum, item) => sum + item.subtotal, 0));
  const discount = deal
    ? roundCurrency(
        Math.min(
          subtotal,
          deal.discountType === 'percent'
            ? (subtotal * deal.discountValue) / 100
            : deal.discountValue,
        ),
      )
    : 0;
  const taxableSubtotal = roundCurrency(subtotal - discount);
  const tax = roundCurrency(taxableSubtotal * 0.05); // 5% tax
  const deliveryFee = subtotal >= 500 ? 0 : 40;
  const totalAmount = roundCurrency(taxableSubtotal + tax + deliveryFee);

  return { subtotal, discount, tax, deliveryFee, totalAmount };
};

const ensureDealMeetsStripeMinimum = (pricing, deal) => {
  if (deal && Math.round(pricing.totalAmount * 100) < 50) {
    throw new AppError(
      "This deal brings the order below Stripe's minimum charge. Add more items or use a smaller discount.",
      400,
    );
  }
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
 * Shared idempotent order finalization used by both verifyPayment and Stripe webhook.
 */
const finalizePaidOrder = async ({ order, paymentIntentId, checkoutSessionId, paymentStatus, actorId }) => {
  if (
    order.payment.status === 'refunded' ||
    order.cancellation?.status === 'completed' ||
    order.status === 'Cancelled' ||
    (order.payment.status === 'paid' && order.stockDeducted)
  ) {
    return order;
  }

  await deductStockForOrder(order.items);

  order.payment.status = 'paid';
  if (checkoutSessionId) order.payment.stripeCheckoutSessionId = checkoutSessionId;
  if (paymentIntentId) order.payment.stripePaymentIntentId = paymentIntentId;
  order.payment.stripePaymentStatus = paymentStatus || 'paid';
  order.payment.paidAt = new Date();
  order.stockDeducted = true;
  order.status = 'Order Received';
  order.statusHistory.push({
    status: 'Order Received',
    updatedAt: new Date(),
    updatedBy: actorId || order.user,
    note: 'Payment verified via Stripe',
  });

  await order.save();
  emitOrderCreated(order);

  checkAndNotifyLowStock().catch((err) => {
    console.error('[Post-Order Low-Stock Check Error]', err.message);
  });

  User.findById(order.user)
    .select('name email')
    .then((customer) => {
      if (customer?.email) {
        return sendOrderConfirmationEmail({
          to: customer.email,
          name: customer.name,
          order,
        });
      }
      return null;
    })
    .catch((err) => {
      console.error('[Order Confirmation Email Error]', err.message);
    });

  return order;
};

const finalizeCancelledOrder = async ({ orderId, actorId, refund }) => {
  const session = await mongoose.startSession();
  let cancelledOrder;
  let completedNow = false;

  try {
    await session.withTransaction(async () => {
      completedNow = false;
      const order = await Order.findById(orderId).session(session);
      if (!order) throw new AppError('Order not found.', 404);
      if (order.cancellation?.status === 'completed') {
        cancelledOrder = order;
        return;
      }
      if (order.cancellation?.status !== 'processing') {
        throw new AppError('Order cancellation is not awaiting a refund.', 409);
      }
      if (!CUSTOMER_CANCELLABLE_STATUSES.includes(order.status)) {
        throw new AppError('This order can no longer be cancelled.', 409);
      }

      if (order.stockDeducted && !order.stockRestored) {
        await restoreStockForOrder(order.items, session);
        order.stockRestored = true;
      }

      order.status = 'Cancelled';
      order.payment.status = 'refunded';
      order.payment.stripePaymentStatus = refund.status || 'succeeded';
      order.cancellation.status = 'completed';
      order.cancellation.refundId = refund.id || order.cancellation.refundId;
      order.cancellation.completedAt = new Date();
      order.statusHistory.push({
        status: 'Cancelled',
        updatedAt: new Date(),
        updatedBy: actorId || order.user,
        note: 'Customer cancellation completed with a full Stripe refund.',
      });

      await order.save({ session });
      cancelledOrder = order;
      completedNow = true;
    });
  } finally {
    await session.endSession();
  }

  return { order: cancelledOrder, completedNow };
};

/**
 * POST /api/orders/preview
 * Computes authoritative order summary & checks stock availability before payment.
 */
const previewOrderSummary = asyncHandler(async (req, res) => {
  const resolvedItems = await buildResolvedOrderItems(req.body.items);
  const requiredMap = aggregateRequiredIngredients(resolvedItems);
  await validateStockAvailability(requiredMap);

  const deal = await resolveActiveDeal(req.body.dealCode);
  const pricing = computeOrderPricing(resolvedItems, deal);
  ensureDealMeetsStripeMinimum(pricing, deal);

  res.status(200).json({
    success: true,
    data: {
      items: resolvedItems,
      pricing,
      deal: getDealSummary(deal, pricing.discount),
      currency: getStripeCurrency(),
    },
  });
});

/**
 * POST /api/orders/create
 * Validates items + stock, calculates totals server-side, and creates either:
 * - Stripe Checkout Session (default, returns checkoutUrl & sessionId)
 * - Stripe PaymentIntent (when paymentFlow === 'payment_intent', returns clientSecret)
 */
const createOrder = asyncHandler(async (req, res) => {
  const resolvedItems = await buildResolvedOrderItems(req.body.items);
  const deliveryAddress = validateDeliveryAddress(req.body.deliveryAddress);
  const notes = assertPlainString(req.body.notes || '', 'Order notes', {
    required: false,
    maxLen: 300,
  });
  const paymentFlow =
    req.body.paymentFlow === 'payment_intent' ? 'payment_intent' : 'checkout_session';

  const requiredMap = aggregateRequiredIngredients(resolvedItems);
  await validateStockAvailability(requiredMap);

  const deal = await resolveActiveDeal(req.body.dealCode);
  const pricing = computeOrderPricing(resolvedItems, deal);
  ensureDealMeetsStripeMinimum(pricing, deal);
  const currency = getStripeCurrency();
  const amountInMinorUnits = Math.round(pricing.totalAmount * 100);

  if (amountInMinorUnits < 50) {
    throw new AppError('Order total is below Stripe minimum charge amount.', 400);
  }

  const order = new Order({
    user: req.user._id,
    items: resolvedItems,
    pricing,
    dealCode: deal?.code || '',
    deliveryAddress,
    notes,
    payment: {
      method: 'stripe',
      status: 'pending',
      currency,
    },
    status: 'Order Received',
    statusHistory: [
      {
        status: 'Order Received',
        updatedAt: new Date(),
        updatedBy: req.user._id,
        note: 'Order initialized awaiting Stripe payment',
      },
    ],
  });

  const stripe = getStripeInstance();

  if (paymentFlow === 'payment_intent') {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInMinorUnits,
      currency,
      automatic_payment_methods: { enabled: true },
      receipt_email: req.user.email,
      metadata: {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        userId: req.user._id.toString(),
        dealCode: deal?.code || '',
      },
    });

    order.payment.stripePaymentIntentId = paymentIntent.id;
    order.payment.stripePaymentStatus = paymentIntent.status;
    await order.save();

    return res.status(201).json({
      success: true,
      message: 'Order created. Confirm payment using Stripe clientSecret.',
      data: {
        order,
        paymentFlow: 'payment_intent',
        paymentIntentId: paymentIntent.id,
        clientSecret: paymentIntent.client_secret,
        publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
      },
    });
  }

  const clientBase = getAllowedClientOrigins()[0] || 'http://localhost:5173';
  const defaultSuccessUrl = `${clientBase}/order-success?session_id={CHECKOUT_SESSION_ID}&order_id=${order._id}`;
  const defaultCancelUrl = `${clientBase}/order-cancelled?order_id=${order._id}`;

  const successUrl = resolveSafeRedirectUrl(req.body.successUrl, defaultSuccessUrl);
  const cancelUrl = resolveSafeRedirectUrl(req.body.cancelUrl, defaultCancelUrl);

  let lineItems;
  if (pricing.discount > 0) {
    const itemSubtotalMinor = resolvedItems.map((item) => Math.round(item.subtotal * 100));
    const orderSubtotalMinor = itemSubtotalMinor.reduce((sum, amount) => sum + amount, 0);
    const discountMinor = Math.round(pricing.discount * 100);
    let allocatedDiscountMinor = 0;
    lineItems = resolvedItems
      .map((item, index) => {
        const itemDiscountMinor =
          index === resolvedItems.length - 1
            ? discountMinor - allocatedDiscountMinor
            : Math.floor((discountMinor * itemSubtotalMinor[index]) / orderSubtotalMinor);
        allocatedDiscountMinor += itemDiscountMinor;
        const discountedItemMinor = itemSubtotalMinor[index] - itemDiscountMinor;
        if (discountedItemMinor <= 0) return null;
        return {
          price_data: {
            currency,
            product_data: {
              name: `${item.name} (${item.size}, ${item.quantity}x)`,
            },
            unit_amount: discountedItemMinor,
          },
          quantity: 1,
        };
      })
      .filter(Boolean);
  } else {
    lineItems = resolvedItems.map((item) => ({
      price_data: {
        currency,
        product_data: {
          name: `${item.name} (${item.size})`,
        },
        unit_amount: Math.round(item.unitPrice * 100),
      },
      quantity: item.quantity,
    }));
  }

  if (pricing.tax > 0) {
    lineItems.push({
      price_data: {
        currency,
        product_data: { name: 'Taxes (5%)' },
        unit_amount: Math.round(pricing.tax * 100),
      },
      quantity: 1,
    });
  }

  if (pricing.deliveryFee > 0) {
    lineItems.push({
      price_data: {
        currency,
        product_data: { name: 'Delivery Fee' },
        unit_amount: Math.round(pricing.deliveryFee * 100),
      },
      quantity: 1,
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    customer_email: req.user.email,
    line_items: lineItems,
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      userId: req.user._id.toString(),
      dealCode: deal?.code || '',
    },
  });

  order.payment.stripeCheckoutSessionId = session.id;
  order.payment.stripePaymentStatus = session.payment_status || 'unpaid';
  await order.save();

  return res.status(201).json({
    success: true,
    message: 'Order created. Redirect user to Stripe checkoutUrl to complete payment.',
    data: {
      order,
      paymentFlow: 'checkout_session',
      sessionId: session.id,
      checkoutUrl: session.url,
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
    },
  });
});

/**
 * POST /api/orders/verify-payment
 * Verifies payment directly with Stripe API (by sessionId or paymentIntentId),
 * marks order paid, atomically deducts stock, and triggers low-stock alerts + email.
 */
const verifyPayment = asyncHandler(async (req, res) => {
  const sessionId =
    typeof req.body.sessionId === 'string' ? req.body.sessionId.trim() : '';
  const paymentIntentId =
    typeof req.body.paymentIntentId === 'string' ? req.body.paymentIntentId.trim() : '';

  if (!sessionId && !paymentIntentId) {
    throw new AppError('Provide either Stripe "sessionId" or "paymentIntentId".', 400);
  }

  const stripe = getStripeInstance();
  let order = null;
  let resolvedIntentId = paymentIntentId;
  let resolvedSessionId = sessionId;
  let stripePaymentStatus = '';

  if (sessionId) {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    order = await Order.findOne({ 'payment.stripeCheckoutSessionId': session.id });
    if (!order && session.metadata?.orderId) {
      order = await Order.findById(session.metadata.orderId);
    }

    if (!order) {
      throw new AppError('Order matching this Stripe checkout session was not found.', 404);
    }

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('You are not authorized to verify payment for this order.', 403);
    }

    if (session.payment_status !== 'paid') {
      throw new AppError(
        `Stripe payment is not completed yet (status: ${session.payment_status}).`,
        400
      );
    }

    const expectedMinor = Math.round(order.pricing.totalAmount * 100);
    if (typeof session.amount_total === 'number' && Math.abs(session.amount_total - expectedMinor) > 5) {
      throw new AppError('Stripe paid amount does not match order total.', 400);
    }

    resolvedIntentId =
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id || '';
    stripePaymentStatus = session.payment_status;
  } else {
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    order = await Order.findOne({ 'payment.stripePaymentIntentId': intent.id });
    if (!order && intent.metadata?.orderId) {
      order = await Order.findById(intent.metadata.orderId);
    }

    if (!order) {
      throw new AppError('Order matching this Stripe PaymentIntent was not found.', 404);
    }

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('You are not authorized to verify payment for this order.', 403);
    }

    if (intent.status !== 'succeeded') {
      throw new AppError(
        `Stripe PaymentIntent has not succeeded (status: ${intent.status}).`,
        400
      );
    }

    const expectedMinor = Math.round(order.pricing.totalAmount * 100);
    if (typeof intent.amount_received === 'number' && Math.abs(intent.amount_received - expectedMinor) > 5) {
      throw new AppError('Stripe received amount does not match order total.', 400);
    }

    stripePaymentStatus = intent.status;
  }

  const alreadyPaid = order.payment.status === 'paid' && order.stockDeducted;
  if (alreadyPaid) {
    return res.status(200).json({
      success: true,
      message: 'Payment already verified and order confirmed.',
      data: { order },
    });
  }

  await finalizePaidOrder({
    order,
    paymentIntentId: resolvedIntentId,
    checkoutSessionId: resolvedSessionId,
    paymentStatus: stripePaymentStatus,
    actorId: req.user._id,
  });

  return res.status(200).json({
    success: true,
    message: 'Stripe payment verified and order confirmed!',
    data: { order },
  });
});

const cancelMyOrder = asyncHandler(async (req, res) => {
  const orderId = assertValidObjectId(req.params.id, 'order ID');
  let order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) throw new AppError('Order not found.', 404);

  if (order.cancellation?.status === 'completed') {
    return res.status(200).json({
      success: true,
      message: 'This order has already been cancelled and refunded.',
      data: { order },
    });
  }
  if (!CUSTOMER_CANCELLABLE_STATUSES.includes(order.status)) {
    throw new AppError('Orders can only be cancelled before they are sent for delivery.', 409);
  }
  if (order.payment.status !== 'paid') {
    throw new AppError('Only paid orders can be cancelled from order history.', 409);
  }

  if (order.cancellation?.status !== 'processing') {
    order = await Order.findOneAndUpdate(
      {
        _id: orderId,
        user: req.user._id,
        status: { $in: CUSTOMER_CANCELLABLE_STATUSES },
        'payment.status': 'paid',
        'cancellation.status': { $in: ['none', null] },
      },
      {
        $set: {
          'cancellation.status': 'processing',
          'cancellation.requestedAt': new Date(),
        },
      },
      { new: true }
    );
    if (!order) {
      order = await Order.findOne({ _id: orderId, user: req.user._id });
      if (!order) throw new AppError('Order not found.', 404);
      if (order.cancellation?.status === 'completed') {
        return res.status(200).json({
          success: true,
          message: 'This order has already been cancelled and refunded.',
          data: { order },
        });
      }
      if (order.cancellation?.status !== 'processing') {
        throw new AppError('Order status changed. Refresh the page and try again.', 409);
      }
    }
  }

  const stripe = getStripeInstance();
  let paymentIntentId = order.payment.stripePaymentIntentId;
  if (!paymentIntentId && order.payment.stripeCheckoutSessionId) {
    const checkoutSession = await stripe.checkout.sessions.retrieve(
      order.payment.stripeCheckoutSessionId
    );
    if (checkoutSession.payment_status !== 'paid') {
      throw new AppError('Stripe has not confirmed payment for this order.', 409);
    }
    paymentIntentId =
      typeof checkoutSession.payment_intent === 'string'
        ? checkoutSession.payment_intent
        : checkoutSession.payment_intent?.id || '';
    if (paymentIntentId) {
      await Order.updateOne(
        { _id: orderId, 'cancellation.status': 'processing' },
        { $set: { 'payment.stripePaymentIntentId': paymentIntentId } }
      );
    }
  }
  if (!paymentIntentId) {
    throw new AppError('Stripe payment reference is missing; contact support for this order.', 409);
  }

  let refund;
  try {
    refund = await stripe.refunds.create(
      {
        payment_intent: paymentIntentId,
        reason: 'requested_by_customer',
        metadata: {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
        },
      },
      {
        idempotencyKey: `customer-order-cancel-${order._id}-${order.cancellation.attempt || 1}`,
      }
    );
  } catch (error) {
    console.error('[Order Cancellation Refund Error]', error.message);
    throw new AppError(
      'Stripe could not confirm the refund. Cancellation is still processing; retry shortly.',
      502
    );
  }

  if (refund.status === 'failed' || refund.status === 'canceled') {
    await Order.updateOne(
      { _id: orderId, 'cancellation.status': 'processing' },
      {
        $set: { 'cancellation.status': 'none', 'cancellation.refundId': '' },
        $inc: { 'cancellation.attempt': 1 },
      }
    );
    throw new AppError('Stripe could not issue the refund. Please try cancelling again.', 502);
  }

  if (refund.status !== 'succeeded') {
    await Order.updateOne(
      { _id: orderId, 'cancellation.status': 'processing' },
      { $set: { 'cancellation.refundId': refund.id } }
    );
    const latestOrder = await Order.findOne({ _id: orderId, user: req.user._id });
    if (latestOrder?.cancellation?.status === 'completed') {
      return res.status(200).json({
        success: true,
        message: 'Order cancelled and full refund completed.',
        data: { order: latestOrder },
      });
    }
    return res.status(202).json({
      success: true,
      message: 'Stripe is processing the refund. Check this order again shortly.',
      data: { order: latestOrder },
    });
  }

  const result = await finalizeCancelledOrder({
    orderId,
    actorId: req.user._id,
    refund,
  });
  if (result.completedNow) {
    emitOrderStatusUpdated(result.order);
    checkAndNotifyLowStock().catch((err) => {
      console.error('[Post-Cancellation Low-Stock Check Error]', err.message);
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Order cancelled and full Stripe refund completed.',
    data: { order: result.order },
  });
});

/**
 * POST /api/orders/webhook
 * Stripe webhook handler (raw body required). Keeps order state synced asynchronously.
 */
const stripeWebhookHandler = async (req, res) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({
      success: false,
      message: 'STRIPE_WEBHOOK_SECRET is not configured.',
    });
  }

  const signature = req.headers['stripe-signature'];
  if (!signature) {
    return res.status(400).json({ success: false, message: 'Missing stripe-signature header.' });
  }

  let event;
  try {
    const stripe = getStripeInstance();
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: `Webhook signature verification failed: ${err.message}`,
    });
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      if (session.payment_status === 'paid') {
        const order =
          (await Order.findOne({ 'payment.stripeCheckoutSessionId': session.id })) ||
          (session.metadata?.orderId ? await Order.findById(session.metadata.orderId) : null);

        if (order) {
          await finalizePaidOrder({
            order,
            checkoutSessionId: session.id,
            paymentIntentId:
              typeof session.payment_intent === 'string' ? session.payment_intent : '',
            paymentStatus: session.payment_status,
          });
        }
      }
    } else if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object;
      const order =
        (await Order.findOne({ 'payment.stripePaymentIntentId': intent.id })) ||
        (intent.metadata?.orderId ? await Order.findById(intent.metadata.orderId) : null);

      if (order) {
        await finalizePaidOrder({
          order,
          paymentIntentId: intent.id,
          paymentStatus: intent.status,
        });
      }
    } else if (event.type === 'payment_intent.payment_failed') {
      const intent = event.data.object;
      const order = await Order.findOne({ 'payment.stripePaymentIntentId': intent.id });
      if (order && order.payment.status === 'pending') {
        order.payment.status = 'failed';
        order.payment.stripePaymentStatus = intent.status;
        await order.save();
      }
    } else if (event.type === 'charge.refunded') {
      const charge = event.data.object;
      const paymentIntentId =
        typeof charge.payment_intent === 'string'
          ? charge.payment_intent
          : charge.payment_intent?.id;
      const fullyRefunded =
        charge.refunded === true ||
        (typeof charge.amount === 'number' &&
          typeof charge.amount_refunded === 'number' &&
          charge.amount_refunded >= charge.amount);

      if (paymentIntentId && fullyRefunded) {
        const order = await Order.findOne({
          'payment.stripePaymentIntentId': paymentIntentId,
          'cancellation.status': 'processing',
        });
        if (order) {
          const result = await finalizeCancelledOrder({
            orderId: order._id,
            actorId: order.user,
            refund: {
              id: order.cancellation.refundId,
              status: 'succeeded',
            },
          });
          if (result.completedNow) {
            emitOrderStatusUpdated(result.order);
            checkAndNotifyLowStock().catch((err) => {
              console.error('[Post-Cancellation Low-Stock Check Error]', err.message);
            });
          }
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error('[Stripe Webhook Processing Error]', error.message);
    return res.status(500).json({ success: false, message: 'Webhook handler error.' });
  }
};

/**
 * GET /api/orders/my-orders (User)
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const includePending = req.query.includePending === 'true';
  const filter = { user: req.user._id };

  if (!includePending) {
    filter['payment.status'] = { $in: ['paid', 'refunded'] };
  } else {
    filter['payment.status'] = { $in: ['paid', 'pending', 'refunded'] };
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
  } else if (typeof status === 'string' && status.trim() === 'Cancelled') {
    filter['payment.status'] = { $in: ['paid', 'refunded'] };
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

  if (order.cancellation?.status === 'processing') {
    throw new AppError('A Stripe refund is processing; the order status cannot be changed yet.', 409);
  }
  if (order.status === 'Cancelled' && nextStatus !== 'Cancelled') {
    throw new AppError('A cancelled order cannot be reopened.', 409);
  }

  if (order.payment.status !== 'paid' && nextStatus !== 'Cancelled') {
    throw new AppError('Cannot advance order status before payment is verified.', 400);
  }

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: req.params.id,
      'cancellation.status': { $in: ['none', null] },
    },
    {
      $set: { status: nextStatus },
      $push: {
        statusHistory: {
          status: nextStatus,
          updatedAt: new Date(),
          updatedBy: req.user._id,
          note,
        },
      },
    },
    { new: true, runValidators: true }
  );
  if (!updatedOrder) {
    throw new AppError(
      'Order changed during this update or a refund is processing. Refresh and try again.',
      409
    );
  }

  emitOrderStatusUpdated(updatedOrder);

  res.status(200).json({
    success: true,
    message: `Order status updated to "${nextStatus}".`,
    data: { order: updatedOrder },
  });
});

module.exports = {
  previewOrderSummary,
  createOrder,
  verifyPayment,
  cancelMyOrder,
  stripeWebhookHandler,
  getMyOrders,
  getOrderById,
  streamOrderStatus,
  getAllOrders,
  updateOrderStatus,
};
