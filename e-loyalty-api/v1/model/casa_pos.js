const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const CASA_POS = sequelize.define('CASA_POS', {
  CASA_POS_ID : {
    primaryKey : true,
    type : DataTypes.BIGINT,
    autoIncrement : true
  },
  TRANSACTION_ID : {
    type : DataTypes.STRING,
    unique : true
  },
  SHOP_CODE: {
    type : DataTypes.STRING
  },
  SHOP_NAME: {
    type : DataTypes.STRING
  },
  SALE_DATE: {
    type : DataTypes.STRING
  },
  RECEIPT_NUMBER : {
    type : DataTypes.STRING
  },
  PRODUCT_GROUP_CODE : {
    type : DataTypes.STRING
  },
  PRODUCT_GROUP_NAME : {
    type : DataTypes.STRING
  },
  PRODUCT_DEPT_CODE : {
    type : DataTypes.STRING
  },
  PRODUCT_DEPT_NAME : {
    type : DataTypes.STRING
  },
  PRODUCT_CODE : {
    type : DataTypes.STRING
  },
  PRODUCT_NAME : {
    type : DataTypes.STRING
  },
  PRICE_PER_UNIT : {
    type : DataTypes.STRING
  },
  TOTAL_QTY : {
    type : DataTypes.INTEGER
  },
  TOTAL_SALE : {
    type : DataTypes.STRING
  },
  TOTAL_DISCOUNT : {
    type : DataTypes.STRING
  },
  TOTAL_SALENET : {
    type : DataTypes.STRING
  },
  TOTAL_VAT : {
    type : DataTypes.STRING
  },
  TOTAL_SALE_NET_EX_VAT : {
    type : DataTypes.STRING
  },
  JPOINT_MEMBER : {
    type : DataTypes.STRING
  },
  REF1 : {
    type : DataTypes.STRING
  },
  REF1 : {
    type : DataTypes.STRING
  },
  STATUS_USED : {
    type : DataTypes.STRING,
    defaultValue : 'AVAILABLE'
  },
  CREATE_BY : {
    type : DataTypes.INTEGER,
    defaultValue : 1
  },
  CREATE_DATE : {
    type : DataTypes.DATE
  },
  UPDATE_BY : {
    type : DataTypes.INTEGER,
    defaultValue : 1
  },
  UPDATE_DATE : {
    type : DataTypes.DATE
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

module.exports = CASA_POS