#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const SERVICES = [
  { name: 'user-service', port: 3001, db: 'user_db', label: 'User' },
  { name: 'product-service', port: 3002, db: 'product_db', label: 'Product' },
  { name: 'order-service', port: 3003, db: 'order_db', label: 'Order' },
  { name: 'payment-service', port: 3004, db: 'payment_db', label: 'Payment' },
  { name: 'notification-service', port: 3005, db: 'notification_db', label: 'Notification' },
];

const EMPTY_DIRS = [
  'src/validations',
  'src/schedulers',
  'src/scripts',
  'src/events',
];

function writeFile(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
}

function packageJson(service) {
  return JSON.stringify(
    {
      name: service.name,
      version: '1.0.0',
      description: `${service.label} Service for Distributed E-Commerce`,
      main: 'src/server.js',
      scripts: {
        dev: 'node --watch src/server.js',
        start: 'node src/server.js',
        'prisma:generate': 'prisma generate',
        'prisma:migrate': 'prisma migrate dev',
      },
      dependencies: {
        '@prisma/client': '^6.4.1',
        amqplib: '^0.10.5',
        dotenv: '^16.4.7',
        express: '^4.21.2',
        ioredis: '^5.5.0',
        joi: '^17.13.3',
      },
      devDependencies: {
        prisma: '^6.4.1',
      },
    },
    null,
    2
  );
}

function envExample(service) {
  return `PORT=${service.port}
NODE_ENV=development

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/${service.db}?schema=public

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_KEY_PREFIX=${service.name.replace('-service', '')}:

RABBITMQ_URL=amqp://guest:guest@localhost:5672
`;
}

function prismaSchema(service) {
  return `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Models will be added starting Day 2 (User service auth)
`;
}

function envJs() {
  return `require('dotenv').config();

const env = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL,
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    keyPrefix: process.env.REDIS_KEY_PREFIX || '',
  },
  rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
};

module.exports = env;
`;
}

function databaseJs() {
  return `const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
`;
}

function redisJs() {
  return `const Redis = require('ioredis');
const env = require('./env');

const redis = new Redis({
  host: env.redis.host,
  port: env.redis.port,
  keyPrefix: env.redis.keyPrefix,
  lazyConnect: true,
  maxRetriesPerRequest: 1,
});

module.exports = redis;
`;
}

function rabbitmqJs() {
  return `const amqp = require('amqplib');
const env = require('./env');

let connection = null;

async function getConnection() {
  if (!connection) {
    connection = await amqp.connect(env.rabbitmqUrl);
  }
  return connection;
}

async function checkConnection() {
  const conn = await getConnection();
  const channel = await conn.createChannel();
  await channel.close();
  return true;
}

module.exports = { getConnection, checkConnection };
`;
}

function prismaModelJs() {
  return `const prisma = require('../config/database');

module.exports = prisma;
`;
}

function responseJs() {
  return `function success(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}

function error(res, message, statusCode = 500, errors = null) {
  const body = {
    success: false,
    message,
  };

  if (errors) {
    body.errors = errors;
  }

  return res.status(statusCode).json(body);
}

module.exports = { success, error };
`;
}

function errorMiddlewareJs() {
  return `const { error } = require('../utils/response');

function notFound(req, res) {
  return error(res, \`Route not found: \${req.method} \${req.originalUrl}\`, 404);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  return error(res, message, statusCode);
}

module.exports = { notFound, errorHandler };
`;
}

function validateMiddlewareJs() {
  return `const { error } = require('../utils/response');

function validate(schema, property = 'body') {
  return (req, res, next) => {
    const { error: validationError, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (validationError) {
      const errors = validationError.details.map((detail) => detail.message);
      return error(res, 'Validation failed', 400, errors);
    }

    req[property] = value;
    next();
  };
}

module.exports = { validate };
`;
}

function healthServiceJs(service) {
  return `const prisma = require('../models/prisma');
const redis = require('../config/redis');
const { checkConnection } = require('../config/rabbitmq');

async function getHealth() {
  const health = {
    service: '${service.name}',
    status: 'ok',
    timestamp: new Date().toISOString(),
    dependencies: {
      postgres: 'unknown',
      redis: 'unknown',
      rabbitmq: 'unknown',
    },
  };

  try {
    await prisma.$queryRaw\`SELECT 1\`;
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
`;
}

function healthControllerJs() {
  return `const healthService = require('../services/health.service');
const { success, error } = require('../utils/response');

async function getHealth(req, res) {
  try {
    const health = await healthService.getHealth();
    const statusCode = health.status === 'ok' ? 200 : 503;
    return success(res, health, statusCode);
  } catch (err) {
    return error(res, err.message, 500);
  }
}

module.exports = { getHealth };
`;
}

function healthRoutesJs() {
  return `const express = require('express');
const healthController = require('../controllers/health.controller');

const router = express.Router();

router.get('/', healthController.getHealth);

module.exports = router;
`;
}

function routesIndexJs() {
  return `const express = require('express');
const healthRoutes = require('./health.routes');

const router = express.Router();

router.use('/health', healthRoutes);

module.exports = router;
`;
}

function appJs() {
  return `const express = require('express');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middlewares/error.middleware');

const app = express();

app.use(express.json());
app.use(routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
`;
}

function serverJs(service) {
  return `const app = require('./app');
const env = require('./config/env');

app.listen(env.port, () => {
  console.log('${service.label} Service running on http://localhost:' + env.port);
});
`;
}

function scaffoldService(service) {
  const base = path.join(ROOT, 'services', service.name);

  writeFile(path.join(base, 'package.json'), packageJson(service));
  writeFile(path.join(base, '.env.example'), envExample(service));
  writeFile(path.join(base, 'prisma/schema.prisma'), prismaSchema(service));
  writeFile(path.join(base, 'src/config/env.js'), envJs());
  writeFile(path.join(base, 'src/config/database.js'), databaseJs());
  writeFile(path.join(base, 'src/config/redis.js'), redisJs());
  writeFile(path.join(base, 'src/config/rabbitmq.js'), rabbitmqJs());
  writeFile(path.join(base, 'src/models/prisma.js'), prismaModelJs());
  writeFile(path.join(base, 'src/utils/response.js'), responseJs());
  writeFile(path.join(base, 'src/middlewares/error.middleware.js'), errorMiddlewareJs());
  writeFile(path.join(base, 'src/middlewares/validate.middleware.js'), validateMiddlewareJs());
  writeFile(path.join(base, 'src/services/health.service.js'), healthServiceJs(service));
  writeFile(path.join(base, 'src/controllers/health.controller.js'), healthControllerJs());
  writeFile(path.join(base, 'src/routes/health.routes.js'), healthRoutesJs());
  writeFile(path.join(base, 'src/routes/index.js'), routesIndexJs());
  writeFile(path.join(base, 'src/app.js'), appJs());
  writeFile(path.join(base, 'src/server.js'), serverJs(service));

  EMPTY_DIRS.forEach((dir) => {
    writeFile(path.join(base, dir, '.gitkeep'), '');
  });

  console.log(`Scaffolded ${service.name}`);
}

SERVICES.forEach(scaffoldService);
console.log('All services scaffolded successfully.');
