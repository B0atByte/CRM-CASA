const { DataTypes, BIGINT } = require("sequelize");
const sequelize = require("../config/connect");

const COUPON_CATEGORY = sequelize.define('COUPON_CATEGORY', {
  COUPON_CATEGORY_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : BIGINT,
    length: 100
  },
  COUPON_CATEGORY_NAME : {
    type : DataTypes.STRING,
    unique: true,
    length: 100
  },
  IS_ACTIVE : {
    type: DataTypes.BOOLEAN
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



module.exports = COUPON_CATEGORY