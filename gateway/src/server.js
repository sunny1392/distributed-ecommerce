const app = require('./app');
const env = require('./config/env');

app.listen(env.port, () => {
  console.log(`Gateway running on http://localhost:${env.port}`);
});
