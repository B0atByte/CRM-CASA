const Sequelize = require("sequelize");
require('dotenv').config()
require('pg').defaults.parseInt8 = true
const sequelize = new Sequelize(process.env.POSTGRES_CONNECTION,{
  logging: false, //ปิด log raw query
  pool: {
    max: 30,
    min: 5,
    acquire: 60000,
    idle: 10000
  },
  timezone: '+07:00',
});

sequelize
  .authenticate()
  // sequelize.sync()
  .then(() => {
    console.log("Connection has been established successfully.");
  })
  .catch(err => {
    console.error("Unable to connect to the database:", err);
  });

module.exports = { sequelize, Sequelize };