const http = require('http');
const createApp = require('./app');
const { env, validateEnvForStartup } = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/db');
const { ensureQuestionBankSeeded } = require('./services/questionBankSeed.service');

const startServer = async () => {
  const { warnings, errors } = validateEnvForStartup();

  warnings.forEach((warning) => {
    console.warn(`[Config Warning] ${warning}`);
  });

  if (errors.length > 0) {
    errors.forEach((error) => {
      console.error(`[Config Error] ${error}`);
    });
    process.exit(1);
  }

  if (env.mongodbUri) {
    try {
      await connectDatabase();
      await ensureQuestionBankSeeded();
    } catch (error) {
      console.error('[MongoDB] Initial connection failed:', error.message);
      if (env.nodeEnv === 'production') {
        process.exit(1);
      }
      console.warn(
        '[MongoDB] Continuing startup in non-production mode; database-backed endpoints will return 503 until MongoDB connects.'
      );
    }
  }

  const app = createApp();
  const server = http.createServer(app);

  // Cloud load-balancer (Render / Nginx / ALB) keep-alive tuning to prevent 502 resets
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;

  server.listen(env.port, '0.0.0.0', () => {
    console.log(`[Server] AI Interview Preparation API running in ${env.nodeEnv} mode on 0.0.0.0:${env.port}`);
    console.log(`[Server] Health check: http://localhost:${env.port}/api/health`);
  });

  let shuttingDown = false;
  const gracefulShutdown = async (signal, exitCode = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[Server] Received ${signal}. Closing HTTP server and MongoDB connection...`);
    server.close(async () => {
      try {
        await disconnectDatabase();
        console.log('[Server] Shutdown complete.');
        process.exit(exitCode);
      } catch (err) {
        console.error('[Server] Error during shutdown:', err);
        process.exit(1);
      }
    });
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT', 0));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM', 0));

  process.on('unhandledRejection', (reason) => {
    console.error('[Server] Unhandled promise rejection:', reason);
    if (env.nodeEnv === 'production') {
      gracefulShutdown('unhandledRejection', 1);
    }
  });

  process.on('uncaughtException', (err) => {
    console.error('[Server] Uncaught exception:', err);
    gracefulShutdown('uncaughtException', 1);
  });
};

startServer();
