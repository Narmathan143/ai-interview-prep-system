import { CONFIG } from './config.js';

let onUnauthorizedCallback = null;

export const setUnauthorizedHandler = (handler) => {
  onUnauthorizedCallback = handler;
};

export const getStoredToken = () => localStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN) || '';

export const setSession = (token, user) => {
  if (token) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN, token);
  }
  if (user) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.USER, JSON.stringify(user));
  }
};

export const clearSession = () => {
  localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
  localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
};

export class ApiClientError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const request = async (endpoint, { method = 'GET', body = null, auth = false } = {}) => {
  const headers = {
    Accept: 'application/json',
    'X-Client-Platform': CONFIG.CLIENT_PLATFORM,
    'X-App-Version': CONFIG.APP_VERSION,
  };

  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (!token) {
      throw new ApiClientError('Authentication token missing. Please sign in.', {
        status: 401,
        code: 'AUTH_TOKEN_MISSING',
      });
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new ApiClientError(
      `Cannot reach backend server at ${CONFIG.API_BASE_URL}. Ensure the Node.js backend is running.`,
      { status: 0, code: 'NETWORK_UNREACHABLE' }
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const errObj = payload?.error || {};
    const message = errObj.message || `Request failed with status ${response.status}.`;
    const code = errObj.code || 'HTTP_ERROR';
    const details = errObj.details || null;

    if (response.status === 401 && auth && typeof onUnauthorizedCallback === 'function') {
      onUnauthorizedCallback(message);
    }

    throw new ApiClientError(message, { status: response.status, code, details });
  }

  return payload;
};

export const api = {
  getHealth: () => request('/api/health'),

  register: (data) => request('/api/auth/register', { method: 'POST', body: data }),
  login: (data) => request('/api/auth/login', { method: 'POST', body: data }),

  getProfile: () => request('/api/users/profile', { auth: true }),
  updateProfile: (data) => request('/api/users/profile', { method: 'PUT', body: data, auth: true }),

  getJobRoles: (query = '') => request(`/api/job-roles${query ? `?${query}` : ''}`),

  startInterview: (data) => request('/api/interviews/start', { method: 'POST', body: data, auth: true }),

  generateQuestions: (interviewId, { count, regenerate = false } = {}) =>
    request(`/api/interviews/${interviewId}/questions/generate`, {
      method: 'POST',
      body: { count, regenerate, engine: 'local' },
      auth: true,
    }),

  getQuestions: (interviewId) => request(`/api/interviews/${interviewId}/questions`, { auth: true }),

  submitAnswer: (interviewId, data) =>
    request(`/api/interviews/${interviewId}/answers`, { method: 'POST', body: data, auth: true }),

  evaluateAnswer: (interviewId, answerId) =>
    request(`/api/interviews/${interviewId}/answers/${answerId}/evaluate`, {
      method: 'POST',
      body: { engine: 'local' },
      auth: true,
    }),

  evaluateInterview: (interviewId) =>
    request(`/api/interviews/${interviewId}/evaluate`, {
      method: 'POST',
      body: { engine: 'local' },
      auth: true,
    }),

  getInterviewHistory: ({ page = 1, limit = 8, status = '' } = {}) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.set('status', status);
    return request(`/api/interviews/history?${params.toString()}`, { auth: true });
  },

  getInterviewDetails: (interviewId) => request(`/api/interviews/${interviewId}`, { auth: true }),

  getReportByInterviewId: (interviewId) =>
    request(`/api/reports/interview/${interviewId}`, { auth: true }),
};
