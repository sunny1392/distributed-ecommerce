const env = require('../config/env');

function getHealth() {
  return {
    service: 'gateway',
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: env.nodeEnv,
    downstream: {
      user: env.services.user,
      product: env.services.product,
      order: env.services.order,
      payment: env.services.payment,
      notification: env.services.notification,
    },
  };
}

module.exports = { getHealth };
