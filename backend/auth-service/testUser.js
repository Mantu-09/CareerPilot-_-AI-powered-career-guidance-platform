const { Sequelize } = require('sequelize');
require('dotenv').config({ path: '../.env' });
const s = new Sequelize(
  `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
  { logging: false }
);
s.query("SELECT id, email FROM users WHERE email='raushan86509@gmail.com'")
  .then(r => console.log('USER:', r[0]))
  .catch(e => console.error(e.message))
  .finally(() => s.close());
