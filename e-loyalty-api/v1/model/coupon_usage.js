const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const COUPON_USAGE = sequelize.define('COUPON_USAGE', {
  COUPON_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : DataTypes.INTEGER
  },
  COUPON_DESC : {
    type : DataTypes.TEXT
  },
  COUPON_CONDITION : {
    type : DataTypes.TEXT
  },
  COUPON_REF : {
    type : DataTypes.STRING
  },
  EFF_DATE : {
    type : DataTypes.DATE
  },
  EXP_DATE : {
    type : DataTypes.DATE
  },
  USAGE_LIMIT : {
    type : DataTypes.INTEGER
  },
  POINT_FOR_REDEEM : {
    type : DataTypes.INTEGER
  },
  COUPON_CATAGORY : {
    type : DataTypes.INTEGER
  },
  STA_CD : {
    type : DataTypes.STRING
  },
  CREATE_DATE : {
    type : DataTypes.DATE
  },
  CREATE_BY : {
    type : DataTypes.STRING
  },
  UPDATE_DATE : {
    type : DataTypes.DATE
  },
  UPDATE_BY : {
    type : DataTypes.STRING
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



module.exports = COUPON_USAGE