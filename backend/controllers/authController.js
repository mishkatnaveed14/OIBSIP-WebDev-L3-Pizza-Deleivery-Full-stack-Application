const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const AppError = require('../utils/appError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken } = require('../utils/jwt');
const {
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require('../utils/emailService');
const { assertPlainString } = require('../middleware/validateMiddleware');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
});

const timingSafeStringEqual = (a, b) => {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
};

const getClientBaseUrl = () => {
  const configured = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim();
  return configured.replace(/\/+$/, '');
};

/**
 * POST /api/auth/register
 * Public registration strictly for standard 'user' accounts.
 */
const registerUser = asyncHandler(async (req, res) => {
  const name = assertPlainString(req.body.name, 'Name', { minLen: 2, maxLen: 80 });
  const email = assertPlainString(req.body.email, 'Email', { minLen: 5, maxLen: 120 }).toLowerCase();
  const password = assertPlainString(req.body.password, 'Password', { minLen: 6, maxLen: 128 });
  const phone = assertPlainString(req.body.phone, 'Phone', { required: false, maxLen: 20 });

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = new User({
    name,
    email,
    password,
    phone,
    role: 'user', // Explicitly enforced; admins cannot self-register
    isVerified: false,
  });

  const { rawToken, otp } = user.generateEmailVerification();
  await user.save();

  const verifyUrl = `${getClientBaseUrl()}/verify-email?token=${rawToken}`;
  await sendVerificationEmail({
    to: user.email,
    name: user.name,
    otp,
    verifyUrl,
  });

  res.status(201).json({
    success: true,
    message: 'Registration successful. Please verify your email using the OTP or verification link sent to you.',
    data: {
      user: user.toSafeJSON(),
    },
  });
});

/**
 * POST /api/auth/verify-email (also supports GET /api/auth/verify-email?token=...)
 * Verifies a user's email using either raw token or (email + 6-digit OTP).
 */
const verifyEmail = asyncHandler(async (req, res) => {
  const token =
    typeof req.body?.token === 'string'
      ? req.body.token.trim()
      : typeof req.query?.token === 'string'
      ? req.query.token.trim()
      : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';

  let user = null;

  if (token) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    user = await User.findOne({
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpires: { $gt: new Date() },
    });
  } else if (email && otp) {
    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');
    user = await User.findOne({
      email,
      emailVerificationOtpHash: otpHash,
      emailVerificationExpires: { $gt: new Date() },
    });
  } else {
    throw new AppError('Provide either a verification token or email + 6-digit OTP.', 400);
  }

  if (!user) {
    throw new AppError('Verification token or OTP is invalid or has expired.', 400);
  }

  user.isVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationOtpHash = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  const jwtToken = signAccessToken(user);

  res.status(200).json({
    success: true,
    message: 'Email verified successfully.',
    data: {
      token: jwtToken,
      user: user.toSafeJSON(),
    },
  });
});

/**
 * POST /api/auth/resend-verification
 */
const resendVerification = asyncHandler(async (req, res) => {
  const email = assertPlainString(req.body.email, 'Email', { minLen: 5, maxLen: 120 }).toLowerCase();

  const user = await User.findOne({ email, role: 'user' });
  if (!user) {
    return res.status(200).json({
      success: true,
      message: 'If an unverified account exists for this email, a new verification code has been sent.',
    });
  }

  if (user.isVerified) {
    throw new AppError('This email address is already verified.', 400);
  }

  const { rawToken, otp } = user.generateEmailVerification();
  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${getClientBaseUrl()}/verify-email?token=${rawToken}`;
  await sendVerificationEmail({
    to: user.email,
    name: user.name,
    otp,
    verifyUrl,
  });

  return res.status(200).json({
    success: true,
    message: 'A new verification OTP and link have been sent to your email.',
  });
});

/**
 * POST /api/auth/login
 * Standard user login (rejects unverified users and rejects admin login on user portal).
 */
const loginUser = asyncHandler(async (req, res) => {
  const email = assertPlainString(req.body.email, 'Email', { minLen: 5, maxLen: 120 }).toLowerCase();
  const password = assertPlainString(req.body.password, 'Password', { minLen: 1, maxLen: 128 });

  const user = await User.findOne({ email }).select('+password');
  if (!user || user.role !== 'user' || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isVerified) {
    throw new AppError('Email not verified. Please check your inbox for the verification OTP/link.', 403);
  }

  const token = signAccessToken(user);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: user.toSafeJSON(),
    },
  });
});

/**
 * POST /api/auth/forgot-password
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const email = assertPlainString(req.body.email, 'Email', { minLen: 5, maxLen: 120 }).toLowerCase();
  const user = await User.findOne({ email });

  if (user) {
    const rawToken = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${getClientBaseUrl()}/reset-password?token=${rawToken}`;
    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });
    } catch (error) {
      user.resetPasswordTokenHash = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });
      throw new AppError('Failed to send password reset email. Please try again later.', 500);
    }
  }

  res.status(200).json({
    success: true,
    message: 'If an account with that email exists, a password reset link has been sent.',
  });
});

/**
 * POST /api/auth/reset-password
 */
const resetPassword = asyncHandler(async (req, res) => {
  const token = assertPlainString(req.body.token, 'Reset token', { minLen: 10, maxLen: 256 });
  const newPassword = assertPlainString(req.body.password, 'New password', { minLen: 6, maxLen: 128 });

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired.', 400);
  }

  user.password = newPassword;
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You can now log in.',
  });
});

/**
 * POST /api/auth/admin/setup
 * One-time bootstrap endpoint to create the initial admin account when no admin exists in DB.
 * Disabled automatically once an admin account exists.
 */
const adminSetup = asyncHandler(async (req, res) => {
  const existingAdminCount = await User.countDocuments({ role: 'admin' });
  if (existingAdminCount > 0) {
    throw new AppError('Admin account is already configured. Please use the admin login endpoint.', 403);
  }

  if (process.env.ADMIN_PASSCODE) {
    const setupPasscode = assertPlainString(req.body.setupPasscode, 'Setup passcode', { minLen: 1, maxLen: 128 });
    if (!timingSafeStringEqual(setupPasscode, process.env.ADMIN_PASSCODE)) {
      throw new AppError('Invalid admin setup passcode.', 403);
    }
  }

  const name = assertPlainString(req.body.name || 'Store Administrator', 'Name', { minLen: 2, maxLen: 80 });
  const email = assertPlainString(req.body.email, 'Email', { minLen: 5, maxLen: 120 }).toLowerCase();
  const password = assertPlainString(req.body.password, 'Password', { minLen: 8, maxLen: 128 });

  const duplicate = await User.findOne({ email });
  if (duplicate) {
    throw new AppError('This email is already registered as a regular user.', 409);
  }

  const admin = await User.create({
    name,
    email,
    password,
    role: 'admin',
    isVerified: true,
  });

  const token = signAccessToken(admin);

  res.status(201).json({
    success: true,
    message: 'Initial admin account created successfully.',
    data: {
      token,
      user: admin.toSafeJSON(),
    },
  });
});

/**
 * POST /api/auth/admin/login
 * Dedicated admin login flow isolated from standard user registration/login.
 */
const loginAdmin = asyncHandler(async (req, res) => {
  const email = assertPlainString(req.body.email, 'Email', { minLen: 5, maxLen: 120 }).toLowerCase();
  const password = assertPlainString(req.body.password, 'Password', { minLen: 1, maxLen: 128 });

  let admin = await User.findOne({ email, role: 'admin' }).select('+password');

  // If no DB admin matches, check env-configured ADMIN_EMAIL / ADMIN_PASSCODE bootstrap credentials
  if (!admin && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSCODE) {
    const envEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
    if (
      timingSafeStringEqual(email, envEmail) &&
      timingSafeStringEqual(password, process.env.ADMIN_PASSCODE)
    ) {
      const existingConflict = await User.findOne({ email });
      if (!existingConflict) {
        admin = await User.create({
          name: 'Store Administrator',
          email: envEmail,
          password,
          role: 'admin',
          isVerified: true,
        });
      }
    }
  } else if (admin) {
    const valid = await admin.comparePassword(password);
    if (!valid) {
      admin = null;
    }
  }

  if (!admin) {
    throw new AppError('Invalid admin credentials.', 401);
  }

  const token = signAccessToken(admin);

  res.status(200).json({
    success: true,
    message: 'Admin login successful.',
    data: {
      token,
      user: admin.toSafeJSON(),
    },
  });
});

/**
 * GET /api/auth/me
 */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toSafeJSON(),
    },
  });
});

/**
 * POST /api/auth/admin/change-password
 */
const changeAdminPassword = asyncHandler(async (req, res) => {
  const currentPassword = assertPlainString(req.body.currentPassword, 'Current password', {
    minLen: 1,
    maxLen: 128,
  });
  const newPassword = assertPlainString(req.body.newPassword, 'New password', {
    minLen: 8,
    maxLen: 128,
  });
  if (currentPassword === newPassword) {
    throw new AppError('Choose a new password different from your current password.', 400);
  }

  const admin = await User.findById(req.user._id).select('+password');
  if (!admin || admin.role !== 'admin') {
    throw new AppError('Admin account not found.', 404);
  }
  if (!(await admin.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect.', 401);
  }

  admin.password = newPassword;
  await admin.save();
  const token = signAccessToken(admin);

  res.status(200).json({
    success: true,
    message: 'Admin password updated successfully.',
    data: {
      token,
      user: admin.toSafeJSON(),
    },
  });
});

module.exports = {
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
};
