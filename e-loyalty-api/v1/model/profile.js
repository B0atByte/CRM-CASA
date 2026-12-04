const { DataTypes, BIGINT } = require("sequelize");
const sequelize = require("../config/connect");

const PROFILE = sequelize.define('PROFILE', {
  PROFILE_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : BIGINT,
    length: 100
  },
  MEMBER_ID : {
    type : DataTypes.STRING,
    unique: true,
    length: 100
  },
  MOBILE_NO : {
    type: DataTypes.STRING,
    length: 20
  },
  FIRST_NAME : {
    type: DataTypes.STRING,
    length: 100
  },
  LAST_NAME : {
    type: DataTypes.STRING,
    length: 100
  },
  BIRTHDATE : {
    type: DataTypes.DATE
  },
  GENDER : {
    type: DataTypes.STRING,
    length: 20
  },
  EMAIL : {
    type: DataTypes.STRING,
    length: 100
  },
  PROFILE_LEVEL : {
    type: DataTypes.STRING,
    length: 50
  },
  LINE_ID : {
    type: DataTypes.STRING,
    length: 100
  },
  LINE_UUID : {
    type: DataTypes.STRING,
    length: 100
  },
  WALLET_ID : {
    type: DataTypes.STRING,
    length: 100
  },
  ID_CARD : {
    type: DataTypes.STRING,
    length: 13
  },
  PASSPORT_NO : {
    type: DataTypes.STRING,
    length: 50
  },
  ID_TYPE : {
    type: DataTypes.STRING,
    length: 10
  },
  PROFILE_REF_CODE : {
    type: DataTypes.STRING,
    length: 50

  },
  PROFILE_REF_BY : {
    type: DataTypes.STRING,
    length: 50
  },
  CUSTOMER_GRADE : {
    type: DataTypes.STRING,
    length: 50
  },
  CREATE_DATE : {
    type: DataTypes.DATE
  },
  UPDATE_DATE : {
    type: DataTypes.DATE
  },
  SHOP_ID : {
    type: DataTypes.STRING
  },
  LAST_LOGIN : {
    type: DataTypes.DATE
  },
  CONNECT_JPOINT : {
    type: DataTypes.BOOLEAN,
    defaultValue : true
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



module.exports = PROFILE