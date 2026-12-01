const { env } = require('../config/env');
const ApiError = require('../utils/apiError');

const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';
  let code = err.code || 'INTERNAL_SERVER_ERROR';
  let details = err.details || null;

  // Handle malformed JSON payload from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON in request body.';
    code = 'INVALID_JSON';
  }

  // Handle Multer multipart upload errors (voice audio uploads)
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      statusCode = 413;
      message = `Uploaded audio file exceeds the ${env.voiceMaxAudioMb} MB limit.`;
      code = 'AUDIO_FILE_TOO_LARGE';
    } else {
      statusCode = 400;
      message = `Audio upload error: ${err.message}`;
      code = 'AUDIO_UPLOAD_ERROR';
    }
  }

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field "${err.path}".`;
    code = 'INVALID_IDENTIFIER';
  }

  // Handle Mongoose ValidationError
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Data validation failed.';
    code = 'MODEL_VALIDATION_ERROR';
    details = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  // Handle MongoDB duplicate key error (E11000)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || {});
    message = duplicateFields.length
      ? `A record with this ${duplicateFields.join(', ')} already exists.`
      : 'Duplicate resource conflict.';
    code = 'DUPLICATE_RESOURCE';
  }

  // Handle MongoDB Atlas network / server selection / timeout errors
  if (
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoNetworkError' ||
    err.name === 'MongoNetworkTimeoutError' ||
    err.name === 'MongoServerSelectionError'
  ) {
    statusCode = 503;
    message = 'Database service is temporarily unavailable. Please try again later.';
    code = 'DATABASE_UNAVAILABLE';
  }

  // Handle Mongoose VersionError (optimistic concurrency conflict)
  if (err.name === 'VersionError') {
    statusCode = 409;
    message = 'Resource was modified concurrently. Please retry your request.';
    code = 'DATABASE_CONFLICT';
  }

  // Handle unexpected MongoServerError without leaking internal details
  if (err.name === 'MongoServerError' && err.code !== 11000) {
    statusCode = 500;
    message = 'A database operation failed. Please try again later.';
    code = 'DATABASE_ERROR';
  }

  if (statusCode >= 500 && env.nodeEnv !== 'test') {
    console.error('[Error]', err);
  }

  const responsePayload = {
    success: false,
    error: {
      code,
      message,
    },
  };

  if (details) {
    responsePayload.error.details = details;
  }

  if (env.nodeEnv === 'development' && statusCode >= 500) {
    responsePayload.error.stack = err.stack;
  }

  res.status(statusCode).json(responsePayload);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
