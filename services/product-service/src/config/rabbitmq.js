const amqp = require('amqplib');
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
