const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');

const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const details = result.array().map((err) => ({
      field: err.path || err.param || 'unknown',
      message: err.msg,
      location: err.location,
    }));

    return next(new ApiError(400, 'Request validation failed.', 'VALIDATION_ERROR', details));
  }
  return next();
};

module.exports = {
  validateRequest,
};
