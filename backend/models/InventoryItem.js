const mongoose = require('mongoose');

const INVENTORY_CATEGORIES = ['base', 'sauce', 'cheese', 'vegetable'];

const inventoryItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Ingredient name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    category: {
      type: String,
      enum: {
        values: INVENTORY_CATEGORIES,
        message: 'Category must be one of: base, sauce, cheese, vegetable',
      },
      required: [true, 'Ingredient category is required'],
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    unit: {
      type: String,
      trim: true,
      default: 'units',
    },
    lowStockThreshold: {
      type: Number,
      min: [0, 'Low-stock threshold cannot be negative'],
      default: null, // Falls back to process.env.LOW_STOCK_THRESHOLD || 20
    },
    lowStockAlertSent: {
      type: Boolean,
      default: false,
    },
    lastLowStockAlertAt: {
      type: Date,
      default: null,
    },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

inventoryItemSchema.index({ category: 1, name: 1 }, { unique: true });

inventoryItemSchema.methods.getEffectiveThreshold = function getEffectiveThreshold() {
  if (typeof this.lowStockThreshold === 'number' && !Number.isNaN(this.lowStockThreshold)) {
    return this.lowStockThreshold;
  }
  const envThreshold = Number(process.env.LOW_STOCK_THRESHOLD);
  return Number.isFinite(envThreshold) && envThreshold >= 0 ? envThreshold : 20;
};

inventoryItemSchema.methods.isLowStock = function isLowStock() {
  return this.stock < this.getEffectiveThreshold();
};

const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);

module.exports = InventoryItem;
module.exports.INVENTORY_CATEGORIES = INVENTORY_CATEGORIES;
