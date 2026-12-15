const crypto = require('crypto');
const mongoose = require('mongoose');

const ORDER_STATUSES = [
  'Order Received',
  'In Kitchen',
  'Sent to Delivery',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

const ingredientSnapshotSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InventoryItem',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    itemType: {
      type: String,
      enum: ['premade', 'custom'],
      required: true,
    },
    pizza: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pizza',
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: String,
      enum: ['small', 'medium', 'large'],
      default: 'medium',
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
      max: [50, 'Maximum 50 units per item'],
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    ingredients: {
      base: { type: ingredientSnapshotSchema, default: null },
      sauce: { type: ingredientSnapshotSchema, default: null },
      cheese: { type: ingredientSnapshotSchema, default: null },
      vegetables: { type: [ingredientSnapshotSchema], default: [] },
    },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Order must contain at least one item',
      },
    },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      discount: { type: Number, default: 0, min: 0 },
      tax: { type: Number, required: true, min: 0 },
      deliveryFee: { type: Number, required: true, min: 0 },
      totalAmount: { type: Number, required: true, min: 0 },
    },
    dealCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    deliveryAddress: {
      street: { type: String, required: [true, 'Street address is required'], trim: true },
      city: { type: String, required: [true, 'City is required'], trim: true },
      state: { type: String, trim: true, default: '' },
      postalCode: { type: String, required: [true, 'Postal code is required'], trim: true },
      phone: { type: String, required: [true, 'Contact phone is required'], trim: true },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    payment: {
      method: {
        type: String,
        default: 'stripe',
      },
      status: {
        type: String,
        enum: PAYMENT_STATUSES,
        default: 'pending',
        index: true,
      },
      currency: {
        type: String,
        default: 'inr',
        lowercase: true,
      },
      stripeCheckoutSessionId: {
        type: String,
        index: true,
        default: '',
      },
      stripePaymentIntentId: {
        type: String,
        index: true,
        default: '',
      },
      stripePaymentStatus: {
        type: String,
        default: '',
      },
      paidAt: {
        type: Date,
        default: null,
      },
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Order Received',
      index: true,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    stockDeducted: {
      type: Boolean,
      default: false,
    },
    stockRestored: {
      type: Boolean,
      default: false,
    },
    cancellation: {
      status: {
        type: String,
        enum: ['none', 'processing', 'completed'],
        default: 'none',
      },
      requestedAt: {
        type: Date,
        default: null,
      },
      completedAt: {
        type: Date,
        default: null,
      },
      refundId: {
        type: String,
        default: '',
      },
      attempt: {
        type: Number,
        min: 1,
        default: 1,
      },
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.pre('validate', function generateOrderNumber(next) {
  if (!this.orderNumber) {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
    this.orderNumber = `PZ-${datePart}-${randomPart}`;
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
module.exports.ORDER_STATUSES = ORDER_STATUSES;
module.exports.PAYMENT_STATUSES = PAYMENT_STATUSES;
