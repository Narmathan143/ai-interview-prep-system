const rateLimit = require('express-rate-limit');
const { ipKeyGenerator } = require('express-rate-limit');
const { env } = require('../config/env');
const ApiError = require('../utils/apiError');

/**
 * Dedicated rate limiter for OpenAI-backed endpoints (question generation,
 * answer evaluation, speech-to-text, and text-to-speech) to protect API usage.
 */
const aiUsageLimiter = rateLimit({
  windowMs: env.aiRateLimitWindowMs,
  max: env.aiRateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    if (req.auth?.userId) {
      return `user:${req.auth.userId}`;
    }
    return ipKeyGenerator(req.ip || '127.0.0.1');
  },
  skip: () => env.nodeEnv === 'test',
  handler: (req, res, next) => {
    next(
      new ApiError(
        429,
        'AI usage limit reached for this time window. Please wait before making more AI requests.',
        'AI_USAGE_LIMIT_EXCEEDED'
      )
    );
  },
});

module.exports = {
  aiUsageLimiter,
};
