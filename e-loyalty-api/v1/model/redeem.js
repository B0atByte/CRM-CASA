const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const REDEEM = sequelize.define('REDEEM', {
  REDEEM_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : DataTypes.INTEGER
  },
  MEMBER_ID : {
    type : DataTypes.STRING
  },
  COUPON_ID : {
    type : DataTypes.STRING
  },
  COUPON_REF : {
    type : DataTypes.STRING
  },
  CREDIT_AMT : {
    type : DataTypes.INTEGER
  },
  POINT_BEFORE : {
    type : DataTypes.INTEGER
  },
  POINT_AFTER : {
    type : DataTypes.INTEGER
  },
  REDEEM_DATE : {
    type : DataTypes.STRING
  },
  STATUS_REDEEM : {
    type : DataTypes.STRING
  },
  CREATE_DATE : {
    type : DataTypes.DATE
  },
}, {
  sequelize,
  timestamps: true,
  paranoid: false,
  createdAt: 'CREATE_DATE',
  updatedAt: false,
  deletedAt: false,
  freezeTableName: true
});



module.exports = REDEEM