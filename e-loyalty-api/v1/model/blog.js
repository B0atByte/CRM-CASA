const { DataTypes, BIGINT } = require("sequelize");
const sequelize = require("../config/connect");

const BLOG = sequelize.define('BLOG', {
  BLOG_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : BIGINT,
    length: 100
  },
  BLOG_NAME_TH : {
    type: DataTypes.STRING,
    length: 255
  },
  BLOG_NAME_EN : {
    type: DataTypes.STRING,
    length: 255
  },
  BLOG_IMAGE : {
    type: DataTypes.STRING,
    length: 100
  },
  BLOG_DESC_TH : {
    type : DataTypes.TEXT
  },
  BLOG_DESC_EN : {
    type : DataTypes.TEXT
  },
  PERIOD_FROM : {
    type: DataTypes.DATE
  },
  PERIOD_TO : {
    type: DataTypes.DATE
  },
  BLOG_ACTION : {
    type: DataTypes.STRING,
    length: 255
  },
  BLOG_URL : {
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



module.exports = BLOG