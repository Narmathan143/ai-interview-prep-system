const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User.model');
const { env } = require('../config/env');
const ApiError = require('../utils/apiError');

const requireAuth = async (req, res, next) => {
  try {
    if (!env.jwtSecret) {
      return next(
        new ApiError(
          503,
          'JWT authentication is not configured on the server. Set JWT_SECRET in backend/.env.',
          'AUTH_NOT_CONFIGURED'
        )
      );
    }

    if (mongoose.connection.readyState !== 1) {
      return next(
        new ApiError(
          503,
          'Database is not connected. Configure MONGODB_URI in backend/.env and ensure MongoDB Atlas is reachable.',
          'DATABASE_NOT_CONNECTED'
        )
      );
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(
        new ApiError(
          401,
          'Authentication required. Provide a valid Bearer token in the Authorization header.',
          'AUTH_TOKEN_MISSING'
        )
      );
    }

    const token = authHeader.split(' ')[1]?.trim();
    if (!token) {
      return next(new ApiError(401, 'Invalid authorization header format.', 'AUTH_TOKEN_INVALID'));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwtSecret);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new ApiError(401, 'Session expired. Please log in again.', 'AUTH_TOKEN_EXPIRED'));
      }
      return next(new ApiError(401, 'Invalid authentication token.', 'AUTH_TOKEN_INVALID'));
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) {
      return next(new ApiError(401, 'User account not found or deactivated.', 'AUTH_USER_INVALID'));
    }

    req.user = user;
    req.auth = {
      userId: user._id.toString(),
      role: user.role,
    };
    return next();
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  requireAuth,
};
