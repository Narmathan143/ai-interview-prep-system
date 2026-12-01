const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isPlaceholder = (value) => {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return (
    trimmed.includes('<username>') ||
    trimmed.includes('<password>') ||
    trimmed.includes('<cluster-url>') ||
    trimmed.includes('<database-name>') ||
    trimmed === 'your_openai_api_key_here' ||
    trimmed === 'replace_with_a_strong_random_jwt_secret_key'
  );
};

const parseCorsOrigins = (raw) => {
  if (!raw || typeof raw !== 'string') {
    return ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:5500'];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const parsePositiveInt = (raw, fallback) => {
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parsePositiveInt(process.env.PORT, 5000),
  mongodbUri: isPlaceholder(process.env.MONGODB_URI) ? '' : process.env.MONGODB_URI.trim(),
  mongodbDbName: (process.env.MONGODB_DB_NAME || '').trim(),
  jwtSecret: isPlaceholder(process.env.JWT_SECRET) ? '' : process.env.JWT_SECRET.trim(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGINS),
  renderExternalUrl: (process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, ''),
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 900000),
  rateLimitMaxRequests: parsePositiveInt(process.env.RATE_LIMIT_MAX_REQUESTS, 100),
  aiRateLimitWindowMs: parsePositiveInt(process.env.AI_RATE_LIMIT_WINDOW_MS, 900000),
  aiRateLimitMaxRequests: parsePositiveInt(process.env.AI_RATE_LIMIT_MAX_REQUESTS, 30),
  openaiApiKey: isPlaceholder(process.env.OPENAI_API_KEY) ? '' : process.env.OPENAI_API_KEY.trim(),
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  openaiMaxTokens: parsePositiveInt(process.env.OPENAI_MAX_TOKENS, 1500),
  openaiTimeoutMs: parsePositiveInt(process.env.OPENAI_TIMEOUT_MS, 30000),
  openaiMaxRetries: Number.parseInt(process.env.OPENAI_MAX_RETRIES || '2', 10),
  openaiTranscriptionModel: process.env.OPENAI_TRANSCRIPTION_MODEL || 'whisper-1',
  openaiTtsModel: process.env.OPENAI_TTS_MODEL || 'tts-1',
  openaiTtsVoice: process.env.OPENAI_TTS_VOICE || 'alloy',
  voiceMaxAudioMb: parsePositiveInt(process.env.VOICE_MAX_AUDIO_MB, 10),
};

const validateEnvForStartup = () => {
  const warnings = [];
  const errors = [];

  if (!env.mongodbUri) {
    const msg = 'MONGODB_URI is not configured. Database-backed endpoints will return 503 until configured.';
    if (env.nodeEnv === 'production') {
      errors.push(msg);
    } else {
      warnings.push(msg);
    }
  }

  if (!env.jwtSecret) {
    const msg = 'JWT_SECRET is not configured. Authentication endpoints will return 503 until configured.';
    if (env.nodeEnv === 'production') {
      errors.push(msg);
    } else {
      warnings.push(msg);
    }
  } else if (env.nodeEnv === 'production' && env.jwtSecret.length < 32) {
    errors.push('JWT_SECRET must be at least 32 characters long in production.');
  }

  if (!env.openaiApiKey) {
    warnings.push(
      'OPENAI_API_KEY is not configured. AI question generation, answer evaluation, and voice endpoints will return 503 until configured.'
    );
  }

  return { warnings, errors };
};

module.exports = {
  env,
  isPlaceholder,
  validateEnvForStartup,
};
