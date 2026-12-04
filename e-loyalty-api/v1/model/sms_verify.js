const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const SMS_VERIFY = sequelize.define('SMS_VERIFY', {
  SMS_VERIFY_ID : {
    primaryKey : true,
    type : DataTypes.BIGINT,
    autoIncrement: true
  },
  REF_CODE : {
    type: DataTypes.STRING

  },
  VERIFY_CODE : {
    type: DataTypes.STRING

  },
  MOBILE_NO : {
    type: DataTypes.STRING

  },
  ID_CARD : {
    type: DataTypes.STRING
  },
  ACCESS_TOKEN : {
    type: DataTypes.STRING

  },
  VERIFY_STATUS : {
    type: DataTypes.BOOLEAN

  },
  CREATE_DATE : {
    type: DataTypes.DATE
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



module.exports = SMS_VERIFY