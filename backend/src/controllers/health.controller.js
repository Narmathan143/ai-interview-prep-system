const { env } = require('../config/env');
const { getDatabaseStatus, pingDatabase } = require('../config/db');
const openaiService = require('../services/openai.service');

const getHealth = async (req, res, next) => {
  try {
    const dbStatus = getDatabaseStatus();
    let dbPing = { ok: false, latencyMs: null };

    if (dbStatus.status === 'connected') {
      try {
        dbPing = await pingDatabase();
      } catch (err) {
        dbPing = { ok: false, latencyMs: null };
      }
    }

    const aiStatus = openaiService.getConfigSummary();
    const authConfigured = Boolean(env.jwtSecret);
    const isFullyHealthy = dbStatus.status === 'connected' && dbPing.ok && authConfigured;

    return res.status(200).json({
      success: true,
      status: isFullyHealthy ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptimeSec: Math.round(process.uptime()),
      environment: env.nodeEnv,
      services: {
        database: {
          ...dbStatus,
          pingOk: dbPing.ok,
          latencyMs: dbPing.latencyMs,
        },
        auth: {
          configured: authConfigured,
        },
        openai: aiStatus,
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getHealth,
};
