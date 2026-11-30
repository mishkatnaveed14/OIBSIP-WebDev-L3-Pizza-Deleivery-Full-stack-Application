const express = require('express');
const {
  getAllInventory,
  createInventoryItem,
  updateInventoryItem,
  updateInventoryStock,
  deleteInventoryItem,
  triggerLowStockCheck,
} = require('../controllers/inventoryController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

// All inventory routes require authenticated Admin role
router.use(protect, authorizeRoles('admin'));

router.get('/', getAllInventory);
router.post('/check-low-stock', triggerLowStockCheck);
router.post('/', uploadSingleImage, createInventoryItem);
router.put('/:id', uploadSingleImage, updateInventoryItem);
router.patch('/:id/stock', updateInventoryStock);
router.delete('/:id', deleteInventoryItem);

module.exports = router;
