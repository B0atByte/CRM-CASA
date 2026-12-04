const { DataTypes, BIGINT } = require("sequelize");
const sequelize = require("../config/connect");

const COUPON_REDEEM = sequelize.define('COUPON_REDEEM', {
  COUPON_REDEEM_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : BIGINT,
    length: 100
  },
  COUPON_ID : {
    type : DataTypes.INTEGER,
    length: 100
  },
  PROFILE_ID : {
    type : DataTypes.STRING
  },
  COUPON_ITEM_ID : {
    type : DataTypes.STRING,
    unique : true
  },
  STATUS_USED : {
    type : DataTypes.STRING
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



module.exports = COUPON_REDEEM