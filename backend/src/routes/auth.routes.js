const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/auth.controller');
const { registerValidation, loginValidation } = require('../validators/auth.validator');
const { validateRequest } = require('../middleware/validate.middleware');
const { requireDatabase } = require('../middleware/db.middleware');
const { env } = require('../config/env');
const ApiError = require('../utils/apiError');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.nodeEnv === 'test',
  handler: (req, res, next) => {
    next(
      new ApiError(
        429,
        'Too many authentication attempts. Please try again after 15 minutes.',
        'AUTH_RATE_LIMIT_EXCEEDED'
      )
    );
  },
});

router.post('/register', authLimiter, registerValidation, validateRequest, requireDatabase, authController.register);
router.post('/login', authLimiter, loginValidation, validateRequest, requireDatabase, authController.login);

module.exports = router;
