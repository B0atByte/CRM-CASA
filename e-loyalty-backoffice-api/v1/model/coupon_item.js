const { DataTypes, BIGINT } = require("sequelize");
const sequelize = require("../config/connect");
const COUPON = require("./coupon");

const COUPON_ITEM = sequelize.define('COUPON_ITEM', {
  COUPON_ITEM_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : BIGINT,
    length: 100
  },
  COUPON_ID : {
    type : DataTypes.BIGINT,
    length: 100
  },
  PROFILE_ID : {
    type : DataTypes.INTEGER
  },
  COUPON_CODE : {
    type : DataTypes.STRING
  },
  COUPON_REF : {
    type : DataTypes.STRING
  },
  STATUS_USED : {
    type : DataTypes.STRING
  },
  REDEEM_DATE : {
    type : DataTypes.DATE
  },
  USED_DATE : {
    type : DataTypes.DATE
  },
  CREATE_BY : {
    type: DataTypes.INTEGER
  },
  CREATE_DATE : {
    type: DataTypes.DATE
  },
  UPDATE_BY : {
    type: DataTypes.INTEGER
  },
  UPDATE_DATE : {
    type: DataTypes.DATE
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

module.exports = COUPON_ITEM