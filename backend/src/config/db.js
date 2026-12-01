const mongoose = require('mongoose');
const { env } = require('./env');

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;
let lastConnectionError = null;

const isValidMongoUri = (uri) =>
  typeof uri === 'string' && (uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://'));

const classifyMongoError = (err) => {
  const name = err?.name || '';
  const message = err?.message || 'Unknown MongoDB error';
  const code = err?.code;

  if (code === 8000 || code === 18 || /authentication failed|bad auth/i.test(message)) {
    return {
      category: 'AUTHENTICATION_FAILED',
      hint: 'Verify your MongoDB Atlas username and password in MONGODB_URI (URL-encode special characters in the password).',
      message: 'MongoDB Atlas authentication failed.',
    };
  }

  if (name === 'MongooseServerSelectionError' || /ENOTFOUND|ECONNREFUSED|whitelist|IP/i.test(message)) {
    return {
      category: 'NETWORK_OR_IP_WHITELIST',
      hint: 'Check that your cluster hostname is correct and your current IP is added under MongoDB Atlas -> Security -> Network Access.',
      message: 'Unable to reach MongoDB Atlas cluster (server selection timed out).',
    };
  }

  if (name === 'MongoParseError' || /Invalid scheme/i.test(message)) {
    return {
      category: 'INVALID_URI',
      hint: 'MONGODB_URI must start with mongodb+srv:// (Atlas) or mongodb://.',
      message: 'Invalid MongoDB connection string format.',
    };
  }

  return {
    category: 'CONNECTION_ERROR',
    hint: 'Inspect MONGODB_URI and MongoDB Atlas cluster status.',
    message: 'Failed to connect to MongoDB.',
  };
};

const registerConnectionListeners = () => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    lastConnectionError = null;
  });

  mongoose.connection.on('reconnected', () => {
    lastConnectionError = null;
    console.log('[MongoDB] Reconnected to MongoDB Atlas.');
  });

  mongoose.connection.on('error', (err) => {
    const info = classifyMongoError(err);
    lastConnectionError = info.category;
    console.error(`[MongoDB] Error (${info.category}): ${info.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Disconnected from MongoDB.');
  });
};

const getDatabaseStatus = () => {
  const readyState = mongoose.connection.readyState;
  const exposeInternals = env.nodeEnv !== 'production';
  return {
    configured: Boolean(env.mongodbUri),
    status: READY_STATE_LABELS[readyState] || 'unknown',
    readyState,
    host: exposeInternals && readyState === 1 ? mongoose.connection.host : null,
    name: exposeInternals && readyState === 1 ? mongoose.connection.name : null,
    lastError: readyState === 1 ? null : lastConnectionError,
  };
};

const pingDatabase = async () => {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return { ok: false, latencyMs: null };
  }
  const start = Date.now();
  await mongoose.connection.db.admin().ping();
  return { ok: true, latencyMs: Date.now() - start };
};

const connectDatabase = async (uriOverride = null) => {
  const uri = uriOverride || env.mongodbUri;
  if (!uri) {
    return false;
  }

  if (!isValidMongoUri(uri)) {
    const err = new Error('MONGODB_URI must start with "mongodb+srv://" or "mongodb://".');
    err.name = 'MongoParseError';
    lastConnectionError = 'INVALID_URI';
    throw err;
  }

  registerConnectionListeners();
  mongoose.set('strictQuery', true);

  const connectOptions = {
    maxPoolSize: 10,
    minPoolSize: 1,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
    family: 4,
    autoIndex: env.nodeEnv !== 'production',
  };

  if (env.mongodbDbName) {
    connectOptions.dbName = env.mongodbDbName;
  }

  try {
    await mongoose.connect(uri, connectOptions);
    lastConnectionError = null;

    const ping = await pingDatabase();
    console.log(
      `[MongoDB] Connected to database "${mongoose.connection.name}" on "${mongoose.connection.host}" (ping: ${ping.latencyMs}ms)`
    );
    return true;
  } catch (err) {
    const classified = classifyMongoError(err);
    lastConnectionError = classified.category;
    const wrapped = new Error(`${classified.message} ${classified.hint}`);
    wrapped.name = err.name;
    wrapped.code = err.code;
    wrapped.category = classified.category;
    throw wrapped;
  }
};

const disconnectDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

module.exports = {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
  pingDatabase,
  isValidMongoUri,
  classifyMongoError,
};
