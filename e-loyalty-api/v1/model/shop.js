const { DataTypes, BIGINT } = require("sequelize");
const sequelize = require("../config/connect");

const SHOP = sequelize.define('SHOP', {
  SHOP_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : BIGINT,
    length: 100
  },
  SHOP_NAME : {
    type : DataTypes.STRING,
    unique: true,
    length: 100
  },
  SHOP_WORK_TIME : {
    type: DataTypes.STRING,
    length: 20
  },
  SHOP_PHONE_NO : {
    type: DataTypes.STRING,
    length: 100
  },
  SHOP_LOCATION : {
    type: DataTypes.STRING,
    length: 100
  },
  SHOP_PARK_FEE : {
    type: DataTypes.STRING
  },
  SHOP_EMAIL : {
    type: DataTypes.STRING,
    length: 100
  },
  SHOP_ADDRESS : {
    type: DataTypes.STRING,
    length: 50
  },
  CREATE_DATE : {
    type: DataTypes.DATE
  },
  CREATE_BY : {
    type: DataTypes.BIGINT
  },
  UPDATE_DATE : {
    type: DataTypes.DATE
  },
  UPDATE_BY : {
    type: DataTypes.BIGINT
  },
}, {
  sequelize,
  timestamps: true,
  paranoid: false,
  createdAt: 'CREATE_DATE',
  updatedAt: 'UPDATE_DATE',
  deletedAt: false,
  freezeTableName: true
});



module.exports = SHOP