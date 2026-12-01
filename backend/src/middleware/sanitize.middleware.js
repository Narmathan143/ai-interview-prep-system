const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const sanitizeObjectInPlace = (target) => {
  if (Array.isArray(target)) {
    for (const item of target) {
      sanitizeObjectInPlace(item);
    }
    return target;
  }

  if (!isPlainObject(target)) {
    return target;
  }

  for (const key of Object.keys(target)) {
    // Strip MongoDB operator keys ($ne, $gt, $where, etc.) and prototype pollution keys
    if (key.startsWith('$') || key.includes('.') || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      delete target[key];
      continue;
    }
    sanitizeObjectInPlace(target[key]);
  }

  return target;
};

/**
 * Prevents NoSQL operator injection and prototype pollution on public API routes.
 */
const sanitizeRequest = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    sanitizeObjectInPlace(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    sanitizeObjectInPlace(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    sanitizeObjectInPlace(req.params);
  }
  return next();
};

module.exports = {
  sanitizeRequest,
  sanitizeObjectInPlace,
};
