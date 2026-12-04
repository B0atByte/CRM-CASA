
const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");
const ADMIN = require("./admin");

const ADMIN_ACCESS = sequelize.define('ADMIN_ACCESS', {
  CREATED_BY: {
    type: DataTypes.INTEGER,
  }
}, {
  sequelize,
  timestamps: true,
  paranoid: false,
  createdAt: 'CREATED_DATE',
  updatedAt: 'UPDATED_DATE',
  deletedAt: false,
  freezeTableName: true
});

ADMIN_ACCESS.belongsTo(ADMIN, { foreignKey: 'CREATED_BY', onDelete: 'NO ACTION' })

module.exports = ADMIN_ACCESS