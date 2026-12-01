const mongoose = require('mongoose');
const ApiError = require('../utils/apiError');

const requireDatabase = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new ApiError(
        503,
        'Database is not connected. Configure MONGODB_URI in backend/.env and ensure MongoDB Atlas is reachable.',
        'DATABASE_NOT_CONNECTED'
      )
    );
  }
  return next();
};

module.exports = {
  requireDatabase,
};
