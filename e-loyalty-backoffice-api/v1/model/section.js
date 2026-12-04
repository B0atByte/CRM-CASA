const { DataTypes, BIGINT } = require("sequelize");
const sequelize = require("../config/connect");

const SECTION = sequelize.define('SECTION', {
  SECTION_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : BIGINT,
    length: 100
  },
  PAGE : {
    type : DataTypes.STRING,
    length: 100
  },
  SECTION_NAME : {
    type : DataTypes.STRING,
    unique: true,
    length: 100
  },
  CREATE_BY : {
    type: DataTypes.INTEGER
  },
  CREATE_DATE : {
    type: DataTypes.DATE
  },
  CREATE_BY : {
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



module.exports = SECTION