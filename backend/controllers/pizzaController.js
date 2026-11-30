const Pizza = require('../models/Pizza');
const InventoryItem = require('../models/InventoryItem');
const AppError = require('../utils/appError');
const asyncHandler = require('../utils/asyncHandler');
const {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require('../config/cloudinary');
const {
  assertPlainString,
  assertValidObjectId,
  assertNonNegativeNumber,
} = require('../middleware/validateMiddleware');

const parseMaybeJson = (value, fieldName) => {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    throw new AppError(`${fieldName} must be valid JSON.`, 400);
  }
};

const validateDefaultIngredients = async (ingredientsInput) => {
  if (!ingredientsInput) return undefined;
  const parsed = parseMaybeJson(ingredientsInput, 'defaultIngredients');
  if (typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new AppError('defaultIngredients must be an object.', 400);
  }

  const result = {
    base: null,
    sauce: null,
    cheese: null,
    vegetables: [],
  };

  const verifyCategory = async (id, expectedCategory) => {
    if (!id) return null;
    assertValidObjectId(id, `${expectedCategory} ID`);
    const item = await InventoryItem.findById(id);
    if (!item || item.category !== expectedCategory) {
      throw new AppError(`Invalid ${expectedCategory} inventory item ID.`, 400);
    }
    return item._id;
  };

  if (parsed.base) result.base = await verifyCategory(parsed.base, 'base');
  if (parsed.sauce) result.sauce = await verifyCategory(parsed.sauce, 'sauce');
  if (parsed.cheese) result.cheese = await verifyCategory(parsed.cheese, 'cheese');

  if (Array.isArray(parsed.vegetables)) {
    for (const vegId of parsed.vegetables) {
      const verified = await verifyCategory(vegId, 'vegetable');
      if (verified) result.vegetables.push(verified);
    }
  }

  return result;
};

/**
 * GET /api/pizzas
 * Public endpoint returning pre-made pizza varieties.
 */
const getAllPizzas = asyncHandler(async (req, res) => {
  const { category, search, includeUnavailable } = req.query;
  const filter = {};

  if (includeUnavailable !== 'true') {
    filter.isAvailable = true;
  }

  if (typeof category === 'string' && category.trim()) {
    filter.category = category.trim();
  }

  if (typeof search === 'string' && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
      { tags: { $regex: escaped, $options: 'i' } },
    ];
  }

  const pizzas = await Pizza.find(filter)
    .populate('defaultIngredients.base', 'name stock isAvailable')
    .populate('defaultIngredients.sauce', 'name stock isAvailable')
    .populate('defaultIngredients.cheese', 'name stock isAvailable')
    .populate('defaultIngredients.vegetables', 'name stock isAvailable')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: pizzas.length,
    data: { pizzas },
  });
});

/**
 * GET /api/pizzas/builder-options
 * Public endpoint returning custom pizza builder steps:
 * Step 1: bases (5 options), Step 2: sauces (5 options), Step 3: cheeses, Step 4: vegetables.
 */
const getBuilderOptions = asyncHandler(async (req, res) => {
  const items = await InventoryItem.find({ isAvailable: true }).sort({ price: 1, name: 1 });

  const formatOption = (item) => ({
    id: item._id,
    name: item.name,
    category: item.category,
    description: item.description,
    price: item.price,
    image: item.image,
    inStock: item.stock > 0,
    stock: item.stock,
  });

  const grouped = {
    bases: [],
    sauces: [],
    cheeses: [],
    vegetables: [],
  };

  for (const item of items) {
    const formatted = formatOption(item);
    if (item.category === 'base') grouped.bases.push(formatted);
    else if (item.category === 'sauce') grouped.sauces.push(formatted);
    else if (item.category === 'cheese') grouped.cheeses.push(formatted);
    else if (item.category === 'vegetable') grouped.vegetables.push(formatted);
  }

  res.status(200).json({
    success: true,
    data: grouped,
  });
});

/**
 * GET /api/pizzas/:id
 */
const getPizzaById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'pizza ID');

  const pizza = await Pizza.findById(req.params.id)
    .populate('defaultIngredients.base', 'name price stock isAvailable')
    .populate('defaultIngredients.sauce', 'name price stock isAvailable')
    .populate('defaultIngredients.cheese', 'name price stock isAvailable')
    .populate('defaultIngredients.vegetables', 'name price stock isAvailable');

  if (!pizza) {
    throw new AppError('Pizza not found.', 404);
  }

  res.status(200).json({
    success: true,
    data: { pizza },
  });
});

/**
 * POST /api/pizzas (Admin only, supports multipart/form-data with Multer + Cloudinary)
 */
const createPizza = asyncHandler(async (req, res) => {
  const name = assertPlainString(req.body.name, 'Pizza name', { minLen: 2, maxLen: 100 });
  const description = assertPlainString(req.body.description, 'Description', { minLen: 5, maxLen: 500 });
  const category = assertPlainString(req.body.category || 'classic', 'Category', { required: false });

  const rawPrices = parseMaybeJson(req.body.prices, 'prices');
  if (!rawPrices || typeof rawPrices !== 'object') {
    throw new AppError('prices object with small, medium, and large is required.', 400);
  }

  const prices = {
    small: assertNonNegativeNumber(rawPrices.small, 'Small price'),
    medium: assertNonNegativeNumber(rawPrices.medium, 'Medium price'),
    large: assertNonNegativeNumber(rawPrices.large, 'Large price'),
  };

  const defaultIngredients = await validateDefaultIngredients(req.body.defaultIngredients);
  const rawTags = req.body.tags ? parseMaybeJson(req.body.tags, 'tags') : [];
  const tags = Array.isArray(rawTags)
    ? rawTags.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim())
    : [];

  let image = { url: '', publicId: '' };
  if (req.file) {
    image = await uploadBufferToCloudinary(req.file.buffer, 'pizza-delivery/pizzas');
  }

  const pizza = await Pizza.create({
    name,
    description,
    category,
    prices,
    defaultIngredients,
    tags,
    image,
    isAvailable: req.body.isAvailable !== 'false' && req.body.isAvailable !== false,
  });

  res.status(201).json({
    success: true,
    message: 'Pizza created successfully.',
    data: { pizza },
  });
});

/**
 * PUT /api/pizzas/:id (Admin only, supports optional Cloudinary image replacement)
 */
const updatePizza = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'pizza ID');

  const pizza = await Pizza.findById(req.params.id);
  if (!pizza) {
    throw new AppError('Pizza not found.', 404);
  }

  if (req.body.name !== undefined) {
    pizza.name = assertPlainString(req.body.name, 'Pizza name', { minLen: 2, maxLen: 100 });
  }
  if (req.body.description !== undefined) {
    pizza.description = assertPlainString(req.body.description, 'Description', { minLen: 5, maxLen: 500 });
  }
  if (req.body.category !== undefined) {
    pizza.category = assertPlainString(req.body.category, 'Category');
  }
  if (req.body.prices !== undefined) {
    const rawPrices = parseMaybeJson(req.body.prices, 'prices');
    pizza.prices = {
      small: rawPrices.small !== undefined ? assertNonNegativeNumber(rawPrices.small, 'Small price') : pizza.prices.small,
      medium: rawPrices.medium !== undefined ? assertNonNegativeNumber(rawPrices.medium, 'Medium price') : pizza.prices.medium,
      large: rawPrices.large !== undefined ? assertNonNegativeNumber(rawPrices.large, 'Large price') : pizza.prices.large,
    };
  }
  if (req.body.defaultIngredients !== undefined) {
    pizza.defaultIngredients = await validateDefaultIngredients(req.body.defaultIngredients);
  }
  if (req.body.tags !== undefined) {
    const rawTags = parseMaybeJson(req.body.tags, 'tags');
    if (Array.isArray(rawTags)) {
      pizza.tags = rawTags.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim());
    }
  }
  if (req.body.isAvailable !== undefined) {
    pizza.isAvailable = req.body.isAvailable !== 'false' && req.body.isAvailable !== false;
  }

  if (req.file) {
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, 'pizza-delivery/pizzas');
    const oldPublicId = pizza.image?.publicId;
    pizza.image = uploaded;
    if (oldPublicId) {
      await deleteFromCloudinary(oldPublicId);
    }
  }

  await pizza.save();

  res.status(200).json({
    success: true,
    message: 'Pizza updated successfully.',
    data: { pizza },
  });
});

/**
 * DELETE /api/pizzas/:id (Admin only)
 */
const deletePizza = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'pizza ID');

  const pizza = await Pizza.findByIdAndDelete(req.params.id);
  if (!pizza) {
    throw new AppError('Pizza not found.', 404);
  }

  if (pizza.image?.publicId) {
    await deleteFromCloudinary(pizza.image.publicId);
  }

  res.status(200).json({
    success: true,
    message: 'Pizza deleted successfully.',
  });
});

module.exports = {
  getAllPizzas,
  getBuilderOptions,
  getPizzaById,
  createPizza,
  updatePizza,
  deletePizza,
};
