const InventoryItem = require('../models/InventoryItem');
const Pizza = require('../models/Pizza');
const AppError = require('../utils/appError');
const asyncHandler = require('../utils/asyncHandler');
const { INVENTORY_CATEGORIES } = InventoryItem;
const {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require('../config/cloudinary');
const {
  syncLowStockAlertFlag,
  checkAndNotifyLowStock,
} = require('../utils/stockService');
const {
  assertPlainString,
  assertValidObjectId,
  assertNonNegativeNumber,
} = require('../middleware/validateMiddleware');

/**
 * GET /api/inventory (Admin only)
 * Returns all inventory items, grouped summary by category, and low-stock highlights.
 */
const getAllInventory = asyncHandler(async (req, res) => {
  const { category, lowStockOnly } = req.query;
  const filter = {};

  if (typeof category === 'string' && category.trim()) {
    if (!INVENTORY_CATEGORIES.includes(category.trim())) {
      throw new AppError(`Invalid category. Allowed: ${INVENTORY_CATEGORIES.join(', ')}`, 400);
    }
    filter.category = category.trim();
  }

  const items = await InventoryItem.find(filter).sort({ category: 1, name: 1 });

  const enriched = items
    .map((item) => {
      const effectiveThreshold = item.getEffectiveThreshold();
      const isLowStock = item.stock < effectiveThreshold;
      return {
        ...item.toObject(),
        effectiveThreshold,
        isLowStock,
      };
    })
    .filter((item) => (lowStockOnly === 'true' ? item.isLowStock : true));

  const grouped = {
    base: [],
    sauce: [],
    cheese: [],
    vegetable: [],
  };

  for (const item of enriched) {
    if (grouped[item.category]) {
      grouped[item.category].push(item);
    }
  }

  const lowStockCount = enriched.filter((i) => i.isLowStock).length;

  res.status(200).json({
    success: true,
    count: enriched.length,
    lowStockCount,
    data: {
      items: enriched,
      grouped,
    },
  });
});

/**
 * POST /api/inventory (Admin only, supports Multer + Cloudinary image upload)
 */
const createInventoryItem = asyncHandler(async (req, res) => {
  const name = assertPlainString(req.body.name, 'Ingredient name', { minLen: 2, maxLen: 80 });
  const category = assertPlainString(req.body.category, 'Category');

  if (!INVENTORY_CATEGORIES.includes(category)) {
    throw new AppError(`Category must be one of: ${INVENTORY_CATEGORIES.join(', ')}`, 400);
  }

  const description = assertPlainString(req.body.description || '', 'Description', {
    required: false,
    maxLen: 300,
  });
  const price = assertNonNegativeNumber(req.body.price, 'Price');
  const stock = req.body.stock !== undefined ? assertNonNegativeNumber(req.body.stock, 'Stock') : 0;
  const unit = assertPlainString(req.body.unit || 'units', 'Unit', { required: false, maxLen: 24 });

  let lowStockThreshold = null;
  if (req.body.lowStockThreshold !== undefined && req.body.lowStockThreshold !== '') {
    lowStockThreshold = assertNonNegativeNumber(req.body.lowStockThreshold, 'Low-stock threshold');
  }

  let image = { url: '', publicId: '' };
  if (req.file) {
    image = await uploadBufferToCloudinary(req.file.buffer, 'pizza-delivery/ingredients');
  }

  const item = await InventoryItem.create({
    name,
    category,
    description,
    price,
    stock,
    unit,
    lowStockThreshold,
    image,
    isAvailable: req.body.isAvailable !== 'false' && req.body.isAvailable !== false,
  });

  res.status(201).json({
    success: true,
    message: 'Inventory item created successfully.',
    data: { item },
  });
});

/**
 * PUT /api/inventory/:id (Admin only)
 */
const updateInventoryItem = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'inventory item ID');

  const item = await InventoryItem.findById(req.params.id);
  if (!item) {
    throw new AppError('Inventory item not found.', 404);
  }

  if (req.body.name !== undefined) {
    item.name = assertPlainString(req.body.name, 'Ingredient name', { minLen: 2, maxLen: 80 });
  }
  if (req.body.category !== undefined) {
    const category = assertPlainString(req.body.category, 'Category');
    if (!INVENTORY_CATEGORIES.includes(category)) {
      throw new AppError(`Category must be one of: ${INVENTORY_CATEGORIES.join(', ')}`, 400);
    }
    item.category = category;
  }
  if (req.body.description !== undefined) {
    item.description = assertPlainString(req.body.description, 'Description', {
      required: false,
      maxLen: 300,
    });
  }
  if (req.body.price !== undefined) {
    item.price = assertNonNegativeNumber(req.body.price, 'Price');
  }
  if (req.body.stock !== undefined) {
    item.stock = assertNonNegativeNumber(req.body.stock, 'Stock');
  }
  if (req.body.unit !== undefined) {
    item.unit = assertPlainString(req.body.unit, 'Unit', { required: false, maxLen: 24 }) || 'units';
  }
  if (req.body.lowStockThreshold !== undefined) {
    item.lowStockThreshold =
      req.body.lowStockThreshold === '' || req.body.lowStockThreshold === null
        ? null
        : assertNonNegativeNumber(req.body.lowStockThreshold, 'Low-stock threshold');
  }
  if (req.body.isAvailable !== undefined) {
    item.isAvailable = req.body.isAvailable !== 'false' && req.body.isAvailable !== false;
  }

  if (req.file) {
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, 'pizza-delivery/ingredients');
    const oldPublicId = item.image?.publicId;
    item.image = uploaded;
    if (oldPublicId) {
      await deleteFromCloudinary(oldPublicId);
    }
  }

  await item.save();
  await syncLowStockAlertFlag(item);

  res.status(200).json({
    success: true,
    message: 'Inventory item updated successfully.',
    data: {
      item: {
        ...item.toObject(),
        effectiveThreshold: item.getEffectiveThreshold(),
        isLowStock: item.isLowStock(),
      },
    },
  });
});

/**
 * PATCH /api/inventory/:id/stock (Admin only)
 * Supports absolute { stock: 40 } or relative { adjustment: 15 } manual stock updates.
 */
const updateInventoryStock = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'inventory item ID');

  const item = await InventoryItem.findById(req.params.id);
  if (!item) {
    throw new AppError('Inventory item not found.', 404);
  }

  let newStock;
  if (req.body.stock !== undefined) {
    newStock = assertNonNegativeNumber(req.body.stock, 'Stock');
  } else if (req.body.adjustment !== undefined) {
    const delta = Number(req.body.adjustment);
    if (!Number.isFinite(delta)) {
      throw new AppError('adjustment must be a valid number.', 400);
    }
    newStock = item.stock + delta;
    if (newStock < 0) {
      throw new AppError('Resulting stock cannot be negative.', 400);
    }
  } else {
    throw new AppError('Provide either "stock" (absolute) or "adjustment" (delta).', 400);
  }

  item.stock = newStock;
  await item.save();
  await syncLowStockAlertFlag(item);

  // Trigger non-blocking low-stock check if manual update placed item below threshold
  if (item.isLowStock() && !item.lowStockAlertSent) {
    checkAndNotifyLowStock().catch((err) => {
      console.error('[Inventory Stock Update Alert Error]', err.message);
    });
  }

  res.status(200).json({
    success: true,
    message: `Stock updated to ${item.stock} ${item.unit}.`,
    data: {
      item: {
        ...item.toObject(),
        effectiveThreshold: item.getEffectiveThreshold(),
        isLowStock: item.isLowStock(),
      },
    },
  });
});

/**
 * DELETE /api/inventory/:id (Admin only)
 */
const deleteInventoryItem = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'inventory item ID');

  const referencedPizza = await Pizza.findOne({
    $or: [
      { 'defaultIngredients.base': req.params.id },
      { 'defaultIngredients.sauce': req.params.id },
      { 'defaultIngredients.cheese': req.params.id },
      { 'defaultIngredients.vegetables': req.params.id },
    ],
  }).select('name');

  if (referencedPizza) {
    throw new AppError(
      `Cannot delete ingredient while it is linked to pizza "${referencedPizza.name}". Update that pizza first.`,
      409
    );
  }

  const item = await InventoryItem.findByIdAndDelete(req.params.id);
  if (!item) {
    throw new AppError('Inventory item not found.', 404);
  }

  if (item.image?.publicId) {
    await deleteFromCloudinary(item.image.publicId);
  }

  res.status(200).json({
    success: true,
    message: 'Inventory item deleted successfully.',
  });
});

/**
 * POST /api/inventory/check-low-stock (Admin only)
 * Allows admins to manually run the low-stock email alert check immediately.
 */
const triggerLowStockCheck = asyncHandler(async (req, res) => {
  const result = await checkAndNotifyLowStock();

  res.status(200).json({
    success: true,
    message:
      result.alertedCount > 0
        ? `Low-stock alert sent for ${result.alertedCount} item(s).`
        : 'No new low-stock alerts to send.',
    data: result,
  });
});

module.exports = {
  getAllInventory,
  createInventoryItem,
  updateInventoryItem,
  updateInventoryStock,
  deleteInventoryItem,
  triggerLowStockCheck,
};
