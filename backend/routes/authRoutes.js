const express = require('express');
const {
  authLimiter,
  registerUser,
  verifyEmail,
  resendVerification,
  loginUser,
  forgotPassword,
  resetPassword,
  adminSetup,
  loginAdmin,
  getMe,
  changeAdminPassword,
} = require('../controllers/authController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Standard user authentication routes
router.post('/register', authLimiter, registerUser);
router.post('/verify-email', authLimiter, verifyEmail);
router.get('/verify-email', authLimiter, verifyEmail);
router.post('/resend-verification', authLimiter, resendVerification);
router.post('/login', authLimiter, loginUser);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);

// Isolated admin authentication & one-time bootstrap routes
router.post('/admin/setup', authLimiter, adminSetup);
router.post('/admin/login', authLimiter, loginAdmin);
router.post('/admin/change-password', protect, authorizeRoles('admin'), changeAdminPassword);

// Authenticated profile route
router.get('/me', protect, getMe);

module.exports = router;
