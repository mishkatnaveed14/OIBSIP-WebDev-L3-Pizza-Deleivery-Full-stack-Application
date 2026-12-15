const InventoryItem = require('../models/InventoryItem');
const AppError = require('./appError');
const { sendLowStockAlertEmail } = require('./emailService');

/**
 * Aggregates total InventoryItem quantities required for an array of resolved order items.
 * @param {Array} orderItems
 * @returns {Map<string, number>} Map of InventoryItem ObjectId string -> required quantity
 */
const aggregateRequiredIngredients = (orderItems) => {
  const requiredMap = new Map();

  const addQty = (itemId, qty) => {
    if (!itemId) return;
    const key = itemId.toString();
    requiredMap.set(key, (requiredMap.get(key) || 0) + qty);
  };

  for (const orderItem of orderItems) {
    const qty = Number(orderItem.quantity) || 1;
    const ing = orderItem.ingredients || {};

    if (ing.base?.item) addQty(ing.base.item, qty);
    if (ing.sauce?.item) addQty(ing.sauce.item, qty);
    if (ing.cheese?.item) addQty(ing.cheese.item, qty);

    if (Array.isArray(ing.vegetables)) {
      for (const veg of ing.vegetables) {
        if (veg?.item) addQty(veg.item, qty);
      }
    }
  }

  return requiredMap;
};

/**
 * Validates that every required ingredient exists, is available, and has sufficient stock.
 * @param {Map<string, number>} requiredMap
 */
const validateStockAvailability = async (requiredMap) => {
  if (requiredMap.size === 0) return;

  const ids = Array.from(requiredMap.keys());
  const inventoryDocs = await InventoryItem.find({ _id: { $in: ids } });
  const docMap = new Map(inventoryDocs.map((doc) => [doc._id.toString(), doc]));

  const shortages = [];

  for (const [id, neededQty] of requiredMap.entries()) {
    const doc = docMap.get(id);
    if (!doc) {
      shortages.push(`Ingredient (${id}) is no longer available.`);
      continue;
    }
    if (!doc.isAvailable) {
      shortages.push(`${doc.name} (${doc.category}) is currently unavailable.`);
      continue;
    }
    if (doc.stock < neededQty) {
      shortages.push(
        `Insufficient stock for ${doc.name}: requested ${neededQty}, available ${doc.stock}.`
      );
    }
  }

  if (shortages.length > 0) {
    throw new AppError(shortages.join(' '), 400, shortages);
  }
};

/**
 * Atomically deducts required inventory quantities using conditional $gte updates.
 * Automatically rolls back prior deductions if any ingredient runs out concurrently.
 * @param {Array} orderItems
 */
const deductStockForOrder = async (orderItems) => {
  const requiredMap = aggregateRequiredIngredients(orderItems);
  if (requiredMap.size === 0) return [];

  const deductedRecords = [];

  try {
    for (const [itemId, qty] of requiredMap.entries()) {
      const updated = await InventoryItem.findOneAndUpdate(
        {
          _id: itemId,
          isAvailable: true,
          stock: { $gte: qty },
        },
        {
          $inc: { stock: -qty },
        },
        { new: true }
      );

      if (!updated) {
        const existing = await InventoryItem.findById(itemId).select('name stock');
        const label = existing ? `${existing.name} (available: ${existing.stock})` : itemId;
        throw new AppError(`Insufficient stock for ingredient: ${label}`, 409);
      }

      deductedRecords.push({ itemId, qty, updated });
    }

    return deductedRecords.map((r) => r.updated);
  } catch (error) {
    // Compensating rollback so partial deductions never corrupt inventory
    await Promise.all(
      deductedRecords.map((record) =>
        InventoryItem.updateOne({ _id: record.itemId }, { $inc: { stock: record.qty } })
      )
    );
    throw error;
  }
};

const restoreStockForOrder = async (orderItems, session) => {
  const requiredMap = aggregateRequiredIngredients(orderItems);
  const restoredItems = [];

  for (const [itemId, qty] of requiredMap.entries()) {
    const options = { new: true };
    if (session) options.session = session;
    const updated = await InventoryItem.findOneAndUpdate(
      { _id: itemId },
      { $inc: { stock: qty } },
      options
    );

    if (!updated) {
      throw new AppError(`Cannot restore stock: inventory item ${itemId} was not found.`, 409);
    }
    restoredItems.push(updated);
  }

  return restoredItems;
};

/**
 * Resets or updates lowStockAlertSent when an item's stock is modified manually.
 * @param {import('mongoose').Document} item
 */
const syncLowStockAlertFlag = async (item) => {
  const threshold = item.getEffectiveThreshold();
  if (item.stock >= threshold && item.lowStockAlertSent) {
    item.lowStockAlertSent = false;
    await item.save();
  }
};

/**
 * Scans inventory for items below threshold that have not yet triggered an alert,
 * sends one consolidated email to the admin, and marks items as alerted.
 */
const checkAndNotifyLowStock = async () => {
  const allItems = await InventoryItem.find({ isAvailable: true });
  const lowStockItems = [];

  for (const item of allItems) {
    const threshold = item.getEffectiveThreshold();
    if (item.stock < threshold && !item.lowStockAlertSent) {
      lowStockItems.push({
        doc: item,
        name: item.name,
        category: item.category,
        stock: item.stock,
        unit: item.unit || 'units',
        threshold,
      });
    } else if (item.stock >= threshold && item.lowStockAlertSent) {
      // Auto-reset flag if stock was replenished
      item.lowStockAlertSent = false;
      await item.save();
    }
  }

  if (lowStockItems.length === 0) {
    return { alertedCount: 0, items: [] };
  }

  const recipient = process.env.ADMIN_ALERT_EMAIL || process.env.ADMIN_EMAIL;
  if (!recipient) {
    console.warn(
      `[Low-Stock Monitor] ${lowStockItems.length} item(s) below threshold, but ADMIN_ALERT_EMAIL / ADMIN_EMAIL is not configured.`
    );
    return {
      alertedCount: 0,
      skippedReason: 'ADMIN_ALERT_EMAIL not configured',
      items: lowStockItems.map(({ name, category, stock, threshold }) => ({
        name,
        category,
        stock,
        threshold,
      })),
    };
  }

  await sendLowStockAlertEmail({
    to: recipient,
    items: lowStockItems,
  });

  const now = new Date();
  await InventoryItem.updateMany(
    { _id: { $in: lowStockItems.map((entry) => entry.doc._id) } },
    { $set: { lowStockAlertSent: true, lastLowStockAlertAt: now } }
  );

  return {
    alertedCount: lowStockItems.length,
    recipient,
    items: lowStockItems.map(({ name, category, stock, threshold }) => ({
      name,
      category,
      stock,
      threshold,
    })),
  };
};

module.exports = {
  aggregateRequiredIngredients,
  validateStockAvailability,
  deductStockForOrder,
  restoreStockForOrder,
  syncLowStockAlertFlag,
  checkAndNotifyLowStock,
};
