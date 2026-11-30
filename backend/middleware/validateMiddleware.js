const mongoose = require('mongoose');
const AppError = require('../utils/appError');

/**
 * Recursively removes MongoDB operator keys ($...) and dotted keys to prevent NoSQL injection.
 */
const sanitizeObject = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizeObject);
  }

  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = sanitizeObject(val);
    }
    return clean;
  }

  return value;
};

/**
 * Express middleware that sanitizes req.body, req.query, and req.params.
 */
const sanitizeNoSqlPayload = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeObject(req.params);
  }
  next();
};

const assertPlainString = (value, fieldName, { required = true, minLen = 1, maxLen = 500 } = {}) => {
  if (value === undefined || value === null || value === '') {
    if (!required) return '';
    throw new AppError(`${fieldName} is required.`, 400);
  }

  if (typeof value !== 'string') {
    throw new AppError(`${fieldName} must be a string.`, 400);
  }

  const trimmed = value.trim();
  if (required && trimmed.length < minLen) {
    throw new AppError(`${fieldName} must be at least ${minLen} character(s).`, 400);
  }
  if (trimmed.length > maxLen) {
    throw new AppError(`${fieldName} must not exceed ${maxLen} characters.`, 400);
  }
  return trimmed;
};

const assertValidObjectId = (id, fieldName = 'ID') => {
  if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${fieldName}.`, 400);
  }
  return id;
};

const assertNonNegativeNumber = (value, fieldName) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new AppError(`${fieldName} must be a valid non-negative number.`, 400);
  }
  return num;
};

const assertPositiveInteger = (value, fieldName, { max = 1000 } = {}) => {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > max) {
    throw new AppError(`${fieldName} must be an integer between 1 and ${max}.`, 400);
  }
  return num;
};

module.exports = {
  sanitizeNoSqlPayload,
  assertPlainString,
  assertValidObjectId,
  assertNonNegativeNumber,
  assertPositiveInteger,
};
