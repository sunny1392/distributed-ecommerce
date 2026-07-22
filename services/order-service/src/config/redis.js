const Redis = require('ioredis');
const env = require('./env');

const redis = new Redis({
  host: env.redis.host,
  port: env.redis.port,
  keyPrefix: env.redis.keyPrefix,
  lazyConnect: true,
  maxRetriesPerRequest: 1,
});

module.exports = redis;
