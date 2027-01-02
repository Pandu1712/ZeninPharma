import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminAuthRoutes from './routes/adminAuthRoutes.js';
import adminProductRoutes from './routes/adminProductRoutes.js';
import adminOrderRoutes from './routes/adminOrderRoutes.js';
import adminOperationsRoutes from './routes/adminOperationsRoutes.js';
import adminMediaRoutes from './routes/adminMediaRoutes.js';
import seoRoutes from './routes/seoRoutes.js';
import complianceRoutes from './routes/complianceRoutes.js';
import { xssSanitizer } from './middleware/sanitizeMiddleware.js';
import { adminOrderController } from './controllers/adminOrderController.js';
import catalogueRoutes from './routes/catalogueRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import { paymentController } from './controllers/paymentController.js';
import { requestLogger } from './middleware/requestLogger.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { requireCsrf } from './middleware/csrfMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const candidateDistPaths = [
  path.resolve(__dirname, '../../frontend/dist'),
  path.resolve(process.cwd(), 'frontend/dist'),
];
const clientDistPath =
  candidateDistPaths.find((p) => fs.existsSync(path.join(p, 'index.html'))) ||
  candidateDistPaths[0];

const app = express();

// Trust reverse proxy (Hostinger Node.js hosting)
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://checkout.razorpay.com'],
        frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
        connectSrc: ["'self'", 'https://api.razorpay.com', 'https://lumberjack.razorpay.com'],
        imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      },
    },
  })
);
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
// Razorpay webhook requires raw body before express.json() and bypasses browser CSRF
app.post(
  '/api/v1/payments/razorpay/webhook',
  express.raw({ type: 'application/json' }),
  paymentController.webhook
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(xssSanitizer);
app.use(cookieParser());
app.use(requestLogger);
app.use('/api', apiRateLimiter);
app.use('/api', requireCsrf);

// Versioned API routes + health alias
app.use('/', seoRoutes);
app.use('/api/v1/compliance', complianceRoutes);
app.use('/api/v1/health', healthRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/admin', adminAuthRoutes);
app.use('/api/v1/admin', adminOperationsRoutes);
app.use('/api/v1/admin/products', adminProductRoutes);
app.use('/api/v1/admin/orders', adminOrderRoutes);
app.use('/api/v1/admin/media', adminMediaRoutes);
app.post('/api/v1/shipping/shiprocket/webhook', adminOrderController.shiprocketWebhook);
app.use('/api/v1', catalogueRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/wishlist', wishlistRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1', publicRoutes);

// Keep API 404s strictly JSON before SPA fallback
app.use('/api', notFoundHandler);

// Serve built React frontend in production (monorepo Hostinger deployment)
if (fs.existsSync(path.join(clientDistPath, 'index.html'))) {
  app.use(express.static(clientDistPath, { maxAge: '7d', index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/assets/') || req.path.startsWith('/products/')) {
      return next();
    }
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
