const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const PROFILE_ACCOUNT = sequelize.define('PROFILE_ACCOUNT', {
  PROFILE_ACCOUNT_ID : {
    primaryKey : true,
    type : DataTypes.BIGINT,
    autoIncrement : true
  },
  UID : {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false,
  },
  PROFILE_ID : {
    type: DataTypes.STRING
  },
  SOCIAL_ID : {
    type: DataTypes.STRING
  },
  CREATE_DATE : {
    type: DataTypes.DATE
  },
  UPDATE_DATE : {
    type: DataTypes.DATE
  },
  RENEW_UID : {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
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



module.exports = PROFILE_ACCOUNT