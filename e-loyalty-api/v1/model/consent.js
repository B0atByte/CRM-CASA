const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const CONSENT = sequelize.define('CONSENT', {
  CONSENT_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : DataTypes.INTEGER
  },
  CONSENT_NAME : {
    type : DataTypes.TEXT
  },
  CONSENT_TYPE : {
    type : DataTypes.TEXT
  },
  CONSENT_POINT_ID : {
    type : DataTypes.TEXT
  },
  CONSENT_COMPANY : {
    type : DataTypes.INTEGER
  },
  CHECK : {
    type : DataTypes.BOOLEAN
  },
  BUNDLE : {
    type : DataTypes.BOOLEAN
  },
  CONSENT_API_KEY : {
    type : DataTypes.STRING
  },
  CONSENT_APPLICATION : {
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



module.exports = CONSENT