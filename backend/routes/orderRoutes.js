const express = require('express');
const {
  previewOrderSummary,
  createOrder,
  verifyPayment,
  cancelMyOrder,
  getMyOrders,
  getOrderById,
  streamOrderStatus,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const {
  protect,
  protectStream,
  authorizeRoles,
} = require('../middleware/authMiddleware');

const router = express.Router();

// User checkout, payment verification & order tracking
router.post('/preview', protect, previewOrderSummary);
router.post('/create', protect, createOrder);
router.post('/verify-payment', protect, verifyPayment);
router.post('/:id/cancel', protect, cancelMyOrder);
router.get('/my-orders', protect, getMyOrders);

// Admin order management
router.get('/', protect, authorizeRoles('admin'), getAllOrders);
router.patch('/:id/status', protect, authorizeRoles('admin'), updateOrderStatus);

// Real-time status stream (SSE) & order details (User owner or Admin)
router.get('/:id/stream', protectStream, streamOrderStatus);
router.get('/:id', protect, getOrderById);

module.exports = router;
