const Razorpay = require('razorpay');
const AppError = require('../utils/appError');

let razorpayInstance = null;

/**
 * Returns a singleton Razorpay test-mode instance configured from env vars.
 * Throws a clean 503 error only when a payment route is invoked without keys.
 */
const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new AppError(
      'Razorpay credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.',
      503
    );
  }

  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return razorpayInstance;
};

module.exports = {
  getRazorpayInstance,
};
