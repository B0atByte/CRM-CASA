
const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const ADMIN = sequelize.define('ADMIN', {
  USER_ID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  USERNAME: {
    type: DataTypes.STRING,
    unique: true
  },
  PASSWORD: {
    type: DataTypes.STRING
  },
  FIRST_NANE: {
    type: DataTypes.STRING
  },
  LAST_NAME: {
    type: DataTypes.STRING
  },
  EMAIL: {
    type: DataTypes.STRING
  },
  MOBILE_NO: {
    type: DataTypes.STRING
  },
  ROLE: {
    type: DataTypes.STRING
  },
  ACTIVE: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  REFRESH_TOKEN: {
    type: DataTypes.STRING,
  },
  ACCESSED_DATE: {
    type: DataTypes.DATE,
  },
  CREATED_BY: {
    type: DataTypes.INTEGER,
  },
  CREATED_DATE: {
    type: DataTypes.DATE,
  },
  UPDATED_BY: {
    type: DataTypes.INTEGER,
  },
  UPDATED_DATE: {
    type: DataTypes.DATE,
  },
  COMPANY_ID: {
    type: DataTypes.INTEGER,
  },
}, {
  sequelize,
  timestamps: true,
  paranoid: false,
  createdAt: 'CREATED_DATE',
  updatedAt: 'UPDATED_DATE',
  deletedAt: false,
  freezeTableName: true
});



module.exports = ADMIN