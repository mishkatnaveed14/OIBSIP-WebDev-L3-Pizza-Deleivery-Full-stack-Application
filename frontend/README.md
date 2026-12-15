# Pizza Delivery Application

React + TypeScript frontend with an Express/MongoDB backend. The backend uses Stripe Checkout in test mode and Nodemailer for account and order emails.

## Run locally

Prerequisites: Node.js and a MongoDB connection.

1. Configure `backend/.env` with the required database, JWT, Stripe, and SMTP settings below.
2. In one terminal:

   ```sh
   cd backend
   npm install
   npm run dev
   ```

3. In another terminal:

   ```sh
   cd frontend
   npm install
   npm run dev
   ```

The frontend runs at `http://localhost:3000` and uses `http://localhost:5000/api` by default. To use a different backend URL, set `VITE_API_URL` in `frontend/.env.local`.

## Backend environment

Put these settings in `backend/.env`; never commit real credentials:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=use_a_long_random_secret
CLIENT_URL=http://localhost:3000

# Use Stripe test-mode keys for free test transactions.
STRIPE_SECRET_KEY=sk_test_your_test_secret
STRIPE_PUBLISHABLE_KEY=pk_test_your_test_publishable_key
STRIPE_CURRENCY=inr
# Needed for Stripe webhook delivery; obtain the signing secret from Stripe CLI/dashboard.
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Use SMTP credentials from your mail provider. Gmail typically requires an app password.
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your_sender_email
SMTP_PASS=your_smtp_app_password
EMAIL_FROM=your_sender_email

# Recipient for scheduled low-stock alerts.
ADMIN_ALERT_EMAIL=admin_email
```

Set `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` to enable real email delivery. Account verification, password reset, and paid-order confirmation emails go to the account email address. Low-stock alerts go to `ADMIN_ALERT_EMAIL` (or `ADMIN_EMAIL`).

## Payment testing

Use Stripe test keys and a Stripe test card, such as `4242 4242 4242 4242`, with any future expiry date and any CVC. Test mode does not charge real money; live Stripe payments are subject to Stripe fees.
