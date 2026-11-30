const AppError = require('../utils/appError');

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Mongoose invalid ObjectId
  if (error.name === 'CastError') {
    error = new AppError(`Invalid ${error.path}: ${error.value}`, 400);
  }

  // Mongoose duplicate key error
  if (error.code === 11000) {
    const duplicateFields = Object.keys(error.keyValue || {}).join(', ');
    error = new AppError(`Duplicate value for field(s): ${duplicateFields}`, 409);
  }

  // Mongoose schema validation error
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((e) => e.message);
    error = new AppError(messages.join('. '), 400, messages);
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    error = new AppError('Invalid authentication token.', 401);
  }
  if (error.name === 'TokenExpiredError') {
    error = new AppError('Authentication token has expired.', 401);
  }

  const statusCode = error.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  if (statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && isProduction && !error.isOperational
        ? 'An unexpected internal server error occurred.'
        : error.message || 'Internal server error',
    ...(error.errors ? { errors: error.errors } : {}),
    ...(!isProduction && statusCode >= 500 ? { stack: err.stack } : {}),
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
