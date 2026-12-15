require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const connectDB = require('./config/db');
const { sanitizeNoSqlPayload } = require('./middleware/validateMiddleware');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const { startLowStockCronJob, stopLowStockCronJob } = require('./utils/lowStockCron');

const authRoutes = require('./routes/authRoutes');
const pizzaRoutes = require('./routes/pizzaRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const dealRoutes = require('./routes/dealRoutes');

const app = express();
const ensureDatabaseConnection = (req, res, next) => {
  connectDB().then(() => next()).catch(next);
};

// Trust proxy headers when deployed behind reverse proxies (rate-limit / IP detection)
app.set('trust proxy', 1);

// Security HTTP headers
app.use(helmet());

// Strict CORS configuration (explicit origin allowlist, never wildcard with credentials)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (Postman, curl, server-to-server) with no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parsers with payload limits
// Stripe Webhook requires the raw request buffer for signature verification
const { stripeWebhookHandler } = require('./controllers/orderController');

app.post(
  '/api/orders/webhook',
  express.raw({ type: 'application/json' }),
  ensureDatabaseConnection,
  stripeWebhookHandler
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Block MongoDB operator injection ($gt, $ne, dotted keys)
app.use(sanitizeNoSqlPayload);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', ensureDatabaseConnection, authRoutes);
app.use('/api/pizzas', ensureDatabaseConnection, pizzaRoutes);
app.use('/api/inventory', ensureDatabaseConnection, inventoryRoutes);
app.use('/api/orders', ensureDatabaseConnection, orderRoutes);
app.use('/api/deals', ensureDatabaseConnection, dealRoutes);
app.use('/api/admin', ensureDatabaseConnection, adminRoutes);

// 404 & centralized error middleware
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;
const server = http.createServer(app);

const startServer = async () => {
  try {
    await connectDB();
    startLowStockCronJob();

    server.listen(PORT, () => {
      console.log(`Pizza Delivery API listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

const shutdown = (signal) => {
  console.log(`${signal} received. Shutting down gracefully...`);
  stopLowStockCronJob();
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.app = app;
module.exports.server = server;
module.exports.startServer = startServer;
