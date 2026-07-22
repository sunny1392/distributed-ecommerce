const healthService = require('../services/health.service');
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
