const OpenAI = require('openai');
const { env } = require('../config/env');
const ApiError = require('../utils/apiError');

let cachedClient = null;
let cachedKey = null;

const isConfigured = () => Boolean(env.openaiApiKey);

const getConfigSummary = () => ({
  configured: isConfigured(),
  model: env.openaiModel,
  maxTokens: env.openaiMaxTokens,
  timeoutMs: env.openaiTimeoutMs,
  transcriptionModel: env.openaiTranscriptionModel,
  ttsModel: env.openaiTtsModel,
  ttsVoice: env.openaiTtsVoice,
  rateLimit: {
    windowMs: env.aiRateLimitWindowMs,
    maxRequests: env.aiRateLimitMaxRequests,
  },
});

const ensureClient = () => {
  if (!isConfigured()) {
    throw new ApiError(
      503,
      'OpenAI API key is not configured. Set OPENAI_API_KEY in backend/.env to enable AI and voice features.',
      'AI_SERVICE_NOT_CONFIGURED'
    );
  }

  if (!cachedClient || cachedKey !== env.openaiApiKey) {
    cachedClient = new OpenAI({
      apiKey: env.openaiApiKey,
      timeout: env.openaiTimeoutMs,
      maxRetries: Number.isFinite(env.openaiMaxRetries) ? Math.max(0, env.openaiMaxRetries) : 2,
    });
    cachedKey = env.openaiApiKey;
  }

  return cachedClient;
};

const assertTextLength = (text, maxChars, fieldName = 'input') => {
  if (typeof text !== 'string' || !text.trim()) {
    throw new ApiError(400, `${fieldName} must be a non-empty string.`, 'INVALID_AI_INPUT');
  }
  if (text.length > maxChars) {
    throw new ApiError(
      400,
      `${fieldName} exceeds maximum allowed length of ${maxChars} characters.`,
      'AI_INPUT_TOO_LONG'
    );
  }
};

const parseJsonContent = (rawContent, contextLabel) => {
  if (typeof rawContent !== 'string' || !rawContent.trim()) {
    throw new ApiError(
      502,
      `AI service returned an empty payload while ${contextLabel}.`,
      'AI_EMPTY_RESPONSE'
    );
  }

  try {
    return JSON.parse(rawContent);
  } catch (err) {
    throw new ApiError(
      502,
      `AI service returned malformed JSON while ${contextLabel}.`,
      'AI_RESPONSE_INVALID'
    );
  }
};

const handleOpenAiError = (err, contextLabel) => {
  if (err instanceof ApiError) {
    throw err;
  }

  const status = err?.status || err?.statusCode;
  const errName = err?.name || '';

  if (errName === 'APIConnectionTimeoutError' || status === 408) {
    throw new ApiError(
      504,
      `OpenAI request timed out while ${contextLabel}. Please retry.`,
      'AI_REQUEST_TIMEOUT'
    );
  }

  if (status === 400) {
    throw new ApiError(
      400,
      `Invalid AI request parameters while ${contextLabel}.`,
      'AI_BAD_REQUEST'
    );
  }

  if (status === 401 || status === 403) {
    throw new ApiError(
      502,
      'OpenAI API authentication failed. Verify OPENAI_API_KEY and project permissions in backend/.env.',
      'AI_AUTH_FAILED'
    );
  }

  if (status === 429) {
    throw new ApiError(
      503,
      'OpenAI API rate limit or billing quota exceeded. Please try again later.',
      'AI_RATE_LIMITED'
    );
  }

  if (status >= 500) {
    throw new ApiError(
      502,
      `OpenAI upstream service is temporarily unavailable while ${contextLabel}.`,
      'AI_UPSTREAM_UNAVAILABLE'
    );
  }

  throw new ApiError(
    502,
    `AI service request failed while ${contextLabel}.`,
    'AI_UPSTREAM_ERROR'
  );
};

module.exports = {
  isConfigured,
  getConfigSummary,
  ensureClient,
  assertTextLength,
  parseJsonContent,
  handleOpenAiError,
};
