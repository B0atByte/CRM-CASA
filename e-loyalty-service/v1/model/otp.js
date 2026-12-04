const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const OTP = sequelize.define('OTP', {
  OTP_ID : {
    primaryKey : true,
    autoIncrement: true,
    type : DataTypes.INTEGER
  },
  OTP_CODE : {
    type: DataTypes.INTEGER

  },
  OTP_REF : {
    type: DataTypes.STRING

  },
  MOBILE_NO : {
    type: DataTypes.STRING

  },
  OTP_VERIFY : {
    type: DataTypes.BOOLEAN
  },
  OTP_COUNT : {
    type: DataTypes.INTEGER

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



module.exports = OTP