const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const { env } = require('../config/env');
const ApiError = require('../utils/apiError');

const signAccessToken = (user) => {
  if (!env.jwtSecret) {
    throw new ApiError(
      503,
      'JWT authentication is not configured on the server. Set JWT_SECRET in backend/.env.',
      'AUTH_NOT_CONFIGURED'
    );
  }

  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

const registerUser = async ({
  fullName,
  email,
  password,
  targetRole,
  experienceLevel,
  skills,
  education,
  phone,
  preferredMode,
}) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new ApiError(409, 'An account with this email address already exists.', 'EMAIL_ALREADY_REGISTERED');
  }

  const user = await User.create({
    fullName,
    email: normalizedEmail,
    password,
    targetRole: targetRole || 'full-stack-developer',
    experienceLevel: experienceLevel || 'fresher',
    skills: Array.isArray(skills) ? skills : [],
    education: education || {},
    phone: phone || '',
    preferredMode: preferredMode || 'voice',
    lastLoginAt: new Date(),
  });

  const token = signAccessToken(user);

  return {
    user: user.toJSON(),
    token,
    tokenType: 'Bearer',
    expiresIn: env.jwtExpiresIn,
  };
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated. Contact support.', 'ACCOUNT_DEACTIVATED');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAccessToken(user);

  return {
    user: user.toJSON(),
    token,
    tokenType: 'Bearer',
    expiresIn: env.jwtExpiresIn,
  };
};

module.exports = {
  signAccessToken,
  registerUser,
  loginUser,
};
