const mongoose = require('mongoose');

const pizzaSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Pizza name is required'],
      unique: true,
      trim: true,
      maxlength: [100, 'Pizza name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Pizza description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      enum: ['classic', 'specialty', 'veg', 'non-veg'],
      default: 'classic',
      index: true,
    },
    prices: {
      small: {
        type: Number,
        required: [true, 'Small size price is required'],
        min: [0, 'Price cannot be negative'],
      },
      medium: {
        type: Number,
        required: [true, 'Medium size price is required'],
        min: [0, 'Price cannot be negative'],
      },
      large: {
        type: Number,
        required: [true, 'Large size price is required'],
        min: [0, 'Price cannot be negative'],
      },
    },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    defaultIngredients: {
      base: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'InventoryItem',
        default: null,
      },
      sauce: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'InventoryItem',
        default: null,
      },
      cheese: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'InventoryItem',
        default: null,
      },
      vegetables: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'InventoryItem',
        },
      ],
    },
    tags: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Pizza', pizzaSchema);
