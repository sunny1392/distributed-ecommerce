const app = require('./app');
const env = require('./config/env');

app.listen(env.port, () => {
  console.log('Product Service running on http://localhost:' + env.port);
});
