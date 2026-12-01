const STORAGE_KEYS = {
  TOKEN: 'ai_interview_jwt_token',
  USER: 'ai_interview_user_profile',
  API_BASE_OVERRIDE: 'ai_interview_api_base',
};

/**
 * Automatically uses the current origin when served by the Node.js backend,
 * or falls back to http://localhost:5000 when opened via Live Server / file://.
 */
const resolveApiBaseUrl = () => {
  const override = localStorage.getItem(STORAGE_KEYS.API_BASE_OVERRIDE);
  if (override) {
    return override.replace(/\/+$/, '');
  }

  const { protocol, hostname, port, origin } = window.location;
  // Any public HTTPS deployment (Render, custom domain, etc.) uses its own origin automatically
  if (protocol === 'https:') {
    return origin;
  }

  if (protocol === 'http:' && (port === '5000' || (!port && hostname !== 'localhost' && hostname !== '127.0.0.1'))) {
    return origin;
  }

  if (protocol === 'http:' && port && port !== '5500' && port !== '5173' && port !== '3000') {
    return origin;
  }

  return 'http://localhost:5000';
};

export const CONFIG = {
  API_BASE_URL: resolveApiBaseUrl(),
  STORAGE_KEYS,
  CLIENT_PLATFORM: 'web',
  APP_VERSION: '1.0.0',
};
