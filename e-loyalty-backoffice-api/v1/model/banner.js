const { DataTypes, BIGINT } = require("sequelize");
const sequelize = require("../config/connect");

const BANNER = sequelize.define('BANNER', {
  BANNER_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : BIGINT,
    length: 100
  },
  BRAND_ID : {
    // multi-brand: which brand owns this banner; null = all brands
    type : BIGINT
  },
  SECTION_ID : {
    type : DataTypes.STRING,
    length: 100
  },
  BANNER_NAME_TH : {
    type: DataTypes.STRING,
    length: 255
  },
  BANNER_NAME_EN : {
    type: DataTypes.STRING,
    length: 255
  },
  BANNER_IMAGE : {
    type: DataTypes.STRING,
    length: 100
  },
  PERIOD_FROM : {
    type: DataTypes.DATE
  },
  PERIOD_TO : {
    type: DataTypes.DATE
  },
  BANNER_ACTION : {
    type: DataTypes.STRING,
    length: 255
  },
  BANNER_URL : {
    type: DataTypes.STRING,
    length: 50
  },
  STATUS : {
    type: DataTypes.STRING,
    length: 100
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



module.exports = BANNER