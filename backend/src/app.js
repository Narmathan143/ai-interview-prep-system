const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { env } = require('./config/env');
const apiRoutes = require('./routes');
const { sanitizeRequest } = require('./middleware/sanitize.middleware');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');
const ApiError = require('./utils/apiError');

const WEB_DIR = path.resolve(__dirname, '../../web');

const createApp = () => {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers (allow clean local static frontend assets)
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'", ...env.corsOrigins, ...(env.renderExternalUrl ? [env.renderExternalUrl] : [])],
        },
      },
    })
  );

  // CORS configuration supporting same-origin deployed Web apps (e.g., Render),
  // explicitly configured CORS_ORIGINS, local dev servers, and native Android apps (no Origin header)
  const devLocalOrigins = new Set([
    'http://localhost:5000',
    'http://127.0.0.1:5000',
    'http://localhost:5500',
    'http://127.0.0.1:5500',
    'http://localhost:3000',
    'http://localhost:5173',
  ]);

  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      const host = req.header('Host');
      const proto = req.header('X-Forwarded-Proto') || req.protocol || 'http';
      const selfOrigin = host ? `${proto}://${host}` : '';

      const isAllowed =
        !origin ||
        (selfOrigin && origin === selfOrigin) ||
        (env.renderExternalUrl && origin === env.renderExternalUrl) ||
        (env.nodeEnv === 'development' && (origin === 'null' || devLocalOrigins.has(origin))) ||
        env.corsOrigins.includes('*') ||
        env.corsOrigins.includes(origin);

      if (isAllowed) {
        return callback(null, {
          origin: true,
          credentials: true,
          methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization', 'X-Client-Platform', 'X-App-Version'],
        });
      }

      return callback(new ApiError(403, `CORS policy blocked origin: ${origin}`, 'CORS_NOT_ALLOWED'));
    })
  );

  // HTTP request logging (skip during automated tests)
  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  }

  // Global API rate limiter
  const apiLimiter = rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.rateLimitMaxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path === '/api/health' || env.nodeEnv === 'test',
    handler: (req, res, next) => {
      next(new ApiError(429, 'Too many requests. Please try again later.', 'RATE_LIMIT_EXCEEDED'));
    },
  });

  app.use('/api', apiLimiter);

  // Body parsers with sensible payload limits + NoSQL injection sanitizer
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(sanitizeRequest);

  // Serve static Web frontend assets (CSS/JS/images) when web/ directory exists
  if (fs.existsSync(WEB_DIR)) {
    app.use(express.static(WEB_DIR, { index: false }));
  }

  // Root route: serve Web frontend HTML to browsers, JSON metadata to API/mobile clients
  app.get('/', (req, res) => {
    const acceptsHtml = typeof req.headers.accept === 'string' && req.headers.accept.includes('text/html');
    const webIndexPath = path.join(WEB_DIR, 'index.html');
    if (acceptsHtml && fs.existsSync(webIndexPath)) {
      return res.sendFile(webIndexPath);
    }

    return res.status(200).json({
      success: true,
      service: 'AI Interview Preparation System API',
      version: '1.0.0',
      healthEndpoint: '/api/health',
      webAppUrl: '/app',
    });
  });

  app.get('/app', (req, res, next) => {
    const webIndexPath = path.join(WEB_DIR, 'index.html');
    if (fs.existsSync(webIndexPath)) {
      return res.sendFile(webIndexPath);
    }
    return next();
  });

  // Mount REST API routes
  app.use('/api', apiRoutes);

  // 404 & global error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

module.exports = createApp;
