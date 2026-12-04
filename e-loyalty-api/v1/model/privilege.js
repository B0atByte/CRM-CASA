const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const PRIVILEGE = sequelize.define('PRIVILEGE', {
  PRIVILEGE_ID: {
    primaryKey : true,
    type : DataTypes.BIGINT,
    autoIncrement : true
  },
  PRIVILEGE_CODE: {
    type : DataTypes.STRING
  },
  PRIVILEGE_TYPE: {
    type : DataTypes.STRING
  },
  PRIVILEGE_MOBILE: {
    type : DataTypes.STRING
  },
  PRIVILEGE_MOBILE: {
    type : DataTypes.STRING
  }
}, {
  sequelize,
  timestamps: true,
  paranoid: false,
  createdAt: 'CREATE_DATE',
  updatedAt: 'UPDATE_DATE',
  deletedAt: false,
  freezeTableName: true
});



module.exports = PRIVILEGE