# Forno Vivo — Pizza Ordering & Inventory Platform

Forno Vivo is a full-stack pizza ordering website with a customer storefront and a separate admin workspace. Customers can browse the menu, build custom pizzas, pay through Stripe Checkout, and follow their orders. Admins can manage orders, products, deals, customers, and ingredient inventory.

## Features

### Customer website

- Responsive storefront with Home, Menu, Build your pizza, and Track order navigation.
- Browse pizzas by category, search the menu, view active deals, and add items to the shopping bag.
- Custom pizza builder with selectable crust, sauce, cheese, toppings, size, and a live price summary. The photo preview is inspiration and does not render every selected ingredient into the image.
- Account registration, email verification, login, and forgot/reset password flows.
- Checkout summary and Stripe test-mode payment.
- Order history, order details, live order-status updates using Server-Sent Events, and cancellation of paid orders while the status is `Order Received` or `In Kitchen`. Eligible cancellations request a Stripe refund and restore stock.
- Dark-mode toggle in the navigation bar.

### Admin workspace

- Separate admin login and protected admin-only tools; customers cannot create admin accounts through the regular registration form.
- Dashboard with order and sales summaries, charts, recent orders, and inventory/customer information.
- Manage menu pizzas and categories, deals, customer records, and admin settings.
- Review incoming orders and update their statuses.
- Manage ingredient inventory (bases, sauces, cheese, and vegetables), adjust stock, and configure low-stock thresholds.
- Scheduled low-stock checks send email alerts to the configured admin recipient.

## Technology

- **Frontend:** React, JavaScript/JSX, Vite, React Router, Zustand, Tailwind CSS, Motion, and Recharts.
- **Backend:** Node.js, Express, and Mongoose.
- **Database:** MongoDB. Use a replica-set-enabled deployment for transaction-backed stock operations.
- **Payments:** Stripe Checkout in test mode.
- **Email:** Nodemailer over SMTP.
- **Scheduled jobs:** node-cron.

## Project layout

```text
backend/
  config/        Database, Stripe, and optional Cloudinary configuration
  controllers/   Authentication, menu, order, inventory, deals, and admin logic
  middleware/    Authentication, validation, uploads, and error handling
  models/        User, pizza, order, deal, and inventory schemas
  routes/        REST API routes
  utils/         Email, stock, scheduled jobs, seed data, and helpers
frontend/
  src/
    components/  Storefront, builder, admin, layout, and shared UI
    pages/       Customer, checkout, tracking, and admin pages
    store/       Authentication, cart, and theme state
```

## Requirements

- A current Node.js LTS release and npm.
- A MongoDB connection string. Transaction-backed stock updates require MongoDB transactions, normally provided by a replica set.
- Stripe test keys for payment testing.
- SMTP credentials to deliver real verification, reset, order, and inventory emails. Gmail generally requires an app password.

## Run locally

Create `backend/.env` using the variables below. Keep real credentials out of source control.

In the first terminal:

```sh
cd backend
npm install
npm run dev
```

In a second terminal:

```sh
cd frontend
npm install
npm run dev
```

The frontend is available at `http://localhost:3000`; the API defaults to `http://localhost:5000/api`. The API health check is `http://localhost:5000/api/health`.

To load the sample menu and inventory data, configure the database connection and then run:

```sh
cd backend
npm run seed
```

The seed script can also create the admin account when `ADMIN_EMAIL` and `ADMIN_PASSCODE` are configured. Keep those credentials private.

## Deploy the backend to Vercel

Create a Vercel project for the backend and set its **Root Directory** to `backend`. Add the backend settings from `backend/.env` in the Vercel project's Environment Variables; Vercel does not load your local `.env` file. At minimum, configure `MONGO_URI`, a strong `JWT_SECRET`, and `CLIENT_URL`, plus Stripe and SMTP settings for the features you enable. Set `CLIENT_URL` to the exact frontend origin (no trailing slash), or a comma-separated list of origins.

In the separate frontend Vercel project, set its **Root Directory** to `frontend` and `VITE_API_URL` to the backend deployment URL followed by `/api`, then redeploy the frontend. `frontend/vercel.json` rewrites browser routes to the Vite app so React Router pages work on direct visits and refreshes. Verify the backend at `/api/health` after deployment.

Vercel runs Express as a serverless function. The backend exports the Express app and connects to MongoDB when database-backed routes are requested. The in-process `node-cron` scheduler is intended for a long-running Node server; configure a Vercel Cron Job and a protected scheduled endpoint separately if you need automated low-stock emails on Vercel.

## Environment configuration

### `backend/.env`

```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=use_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000

# Stripe test-mode keys. Do not use live keys for local payment testing.
STRIPE_SECRET_KEY=sk_test_your_test_secret
STRIPE_PUBLISHABLE_KEY=pk_test_your_test_publishable_key
STRIPE_CURRENCY=inr
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_signing_secret

# SMTP settings for real email delivery.
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your_sender_email
SMTP_PASS=your_smtp_app_password
EMAIL_FROM=your_sender_email

# Initial admin account / admin login fallback.
ADMIN_EMAIL=admin_email
ADMIN_PASSCODE=use_a_private_admin_passcode

# Optional inventory alert settings.
ADMIN_ALERT_EMAIL=admin_alert_recipient
LOW_STOCK_THRESHOLD=20
LOW_STOCK_CRON=*/15 * * * *

# Optional: required when enabling Cloudinary-backed image uploads.
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

`CLIENT_URL` may contain a comma-separated list of allowed frontend origins. If SMTP is not configured, email messages are previewed in the backend log and are not delivered. Low-stock alerts are sent to `ADMIN_ALERT_EMAIL`, falling back to `ADMIN_EMAIL`.

### `frontend/.env.local` (optional)

Set this only when the API is not at its default address:

```env
VITE_API_URL=http://localhost:5000/api
```

## Admin access

Use the separate `/admin/login` page. The `/admin/setup` flow is only for creating the first admin when no admin account exists; it is disabled after an admin is configured. If `ADMIN_PASSCODE` is set, the setup flow requires it. Never commit admin credentials.

## Main website routes

| Page | Route |
| --- | --- |
| Home | `/` |
| Menu | `/menu` |
| Build your pizza | `/builder` |
| Checkout | `/checkout` |
| Order confirmation / cancellation | `/order-success`, `/order-cancelled` |
| Order history / tracking | `/orders`, `/orders/:id` |
| Customer account | `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password` |
| Admin login / initial setup | `/admin/login`, `/admin/setup` |
| Admin workspace | `/admin` — Dashboard, Orders, Menu, Inventory, Categories, Deals, Customers, and Settings |

## Payments and webhooks

Checkout uses Stripe test mode when configured with `sk_test_...` and `pk_test_...` keys. Stripe's standard test card `4242 4242 4242 4242` can be used with any future expiry date and any CVC. Test mode does not charge real money; live transactions require live keys and may incur Stripe fees.

For local webhook testing, forward Stripe events to:

```text
http://localhost:5000/api/orders/webhook
```

Configure the resulting webhook signing secret as `STRIPE_WEBHOOK_SECRET`. Webhooks are used to verify payment/refund events; the server validates their signatures.

## API overview

All API routes are under `/api`:

| Route | Purpose |
| --- | --- |
| `/health` | API health check |
| `/auth` | Registration, email verification, login, password reset, and admin authentication |
| `/pizzas` | Public menu and builder options; admin menu management |
| `/deals` | Active customer-facing deals |
| `/orders` | Checkout, payment verification, order history, tracking, cancellation, and admin order management |
| `/inventory` | Admin inventory management and low-stock checks |
| `/admin` | Admin customer and deal management |

## Scripts

| Directory | Command | Description |
| --- | --- | --- |
| `backend` | `npm run dev` | Start the API with Nodemon |
| `backend` | `npm start` | Start the API with Node.js |
| `backend` | `npm run seed` | Seed sample menu, inventory, and configured admin data |
| `frontend` | `npm run dev` | Start the Vite development server on port 3000 |
| `frontend` | `npm run build` | Create the production frontend build |
| `frontend` | `npm run preview` | Preview the production build locally |
