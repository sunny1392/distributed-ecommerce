const prisma = require('../models/prisma');
const redis = require('../config/redis');
const { checkConnection } = require('../config/rabbitmq');

async function getHealth() {
  const health = {
    service: 'notification-service',
    status: 'ok',
    timestamp: new Date().toISOString(),
    dependencies: {
      postgres: 'unknown',
      redis: 'unknown',
      rabbitmq: 'unknown',
    },
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    health.dependencies.postgres = 'connected';
  } catch (err) {
    health.dependencies.postgres = 'disconnected';
    health.status = 'degraded';
    health.errors = health.errors || [];
    health.errors.push('postgres: ' + err.message);
  }

  try {
    if (redis.status !== 'ready') {
      await redis.connect();
    }
    const pong = await redis.ping();
    health.dependencies.redis = pong === 'PONG' ? 'connected' : 'disconnected';
    if (pong !== 'PONG') {
      health.status = 'degraded';
    }
  } catch (err) {
    health.dependencies.redis = 'disconnected';
    health.status = 'degraded';
    health.errors = health.errors || [];
    health.errors.push('redis: ' + err.message);
  }

  try {
    await checkConnection();
    health.dependencies.rabbitmq = 'connected';
  } catch (err) {
    health.dependencies.rabbitmq = 'disconnected';
    health.status = 'degraded';
    health.errors = health.errors || [];
    health.errors.push('rabbitmq: ' + err.message);
  }

  return health;
}

module.exports = { getHealth };
