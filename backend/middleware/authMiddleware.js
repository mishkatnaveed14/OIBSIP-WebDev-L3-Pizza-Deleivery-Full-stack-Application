const User = require('../models/User');
const AppError = require('../utils/appError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../utils/jwt');

const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const loadAuthenticatedUser = async (token) => {
  if (!token) {
    throw new AppError('Authentication required. Please provide a valid Bearer token.', 401);
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Session expired. Please log in again.', 401);
    }
    throw new AppError('Invalid authentication token.', 401);
  }

  const user = await User.findById(decoded.id).select('+passwordChangedAt');
  if (!user) {
    throw new AppError('The account belonging to this token no longer exists.', 401);
  }

  if (user.changedPasswordAfter(decoded.iat)) {
    throw new AppError('Password was recently changed. Please log in again.', 401);
  }

  if (user.role === 'user' && !user.isVerified) {
    throw new AppError('Please verify your email address before accessing this resource.', 403);
  }

  return user;
};

/**
 * Standard JWT protection middleware using Authorization: Bearer <token>.
 */
const protect = asyncHandler(async (req, res, next) => {
  const token = extractBearerToken(req);
  req.user = await loadAuthenticatedUser(token);
  next();
});

/**
 * SSE stream protection middleware (supports Bearer header or query token for native EventSource).
 */
const protectStream = asyncHandler(async (req, res, next) => {
  const token =
    extractBearerToken(req) ||
    (typeof req.query.token === 'string' ? req.query.token.trim() : null);

  req.user = await loadAuthenticatedUser(token);
  next();
});

/**
 * Role-based authorization guard.
 * @param  {...string} roles
 */
const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(
      new AppError('You do not have permission to perform this action.', 403)
    );
  }
  return next();
};

module.exports = {
  protect,
  protectStream,
  authorizeRoles,
};
