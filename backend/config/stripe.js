const Stripe = require('stripe');
const AppError = require('../utils/appError');

let stripeInstance = null;

/**
 * Returns a singleton Stripe SDK instance configured from STRIPE_SECRET_KEY (Test Mode: sk_test_...).
 * Throws a clean 503 error only when a payment route is invoked without a configured key.
 */
const getStripeInstance = () => {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey || !secretKey.trim()) {
    throw new AppError(
      'Stripe secret key is not configured. Set STRIPE_SECRET_KEY in backend/.env.',
      503
    );
  }

  if (!stripeInstance) {
    stripeInstance = new Stripe(secretKey.trim());
  }

  return stripeInstance;
};

module.exports = {
  getStripeInstance,
};
