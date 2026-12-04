const { Sequelize } = require('sequelize')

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

sequelize.synced = sequelize.authenticate()
  .then(() => {
    console.log('Connection has been established successfully.')
    return sequelize.sync()
  })
  .then(() => console.log('The table was just created (if not already created)!'))
  .catch(console.error)

module.exports = sequelize