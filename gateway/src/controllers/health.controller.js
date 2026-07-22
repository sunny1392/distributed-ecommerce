const healthService = require('../services/health.service');
const { success } = require('../utils/response');

async function getHealth(req, res) {
  const health = healthService.getHealth();
  return success(res, health);
}

module.exports = { getHealth };
