const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const NEW_PROMOTION = sequelize.define('NEW_PROMOTION', {
  TRANS_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : DataTypes.INTEGER,
  },
  TRANS_TYPE : {
    type : DataTypes.STRING,
  },
  TRANS_DESC : {
    type : DataTypes.STRING,
  },
  EFF_DATE : {
    type : DataTypes.DATE,
  },
  EXP_DATE : {
    type : DataTypes.DATE,
  },
  CREATE_DATE : {
    type : DataTypes.DATE,
  },
  UPDATE_DATE : {
    type : DataTypes.DATE,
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



module.exports = NEW_PROMOTION