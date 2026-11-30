const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// In-memory runtime secret fallback when JWT_SECRET is not set in local dev.
const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0) {
    return process.env.JWT_SECRET;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production.');
  }

  return runtimeFallbackSecret;
};

const signAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      issuer: 'pizza-delivery-api',
    }
  );
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, getJwtSecret(), {
    issuer: 'pizza-delivery-api',
  });
};

module.exports = {
  signAccessToken,
  verifyAccessToken,
};
