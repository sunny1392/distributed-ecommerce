const app = require('./app');
const env = require('./config/env');

app.listen(env.port, () => {
  console.log('Notification Service running on http://localhost:' + env.port);
});
