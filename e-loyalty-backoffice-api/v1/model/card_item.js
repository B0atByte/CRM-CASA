const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");

const CARD_ITEM = sequelize.define(
  "CARD_ITEM",
  {
    CARD_ITEM_ID: {
      primaryKey: true,
      type: DataTypes.BIGINT,
      autoIncrement: true,
    },
    CARD_ID: {
      type: DataTypes.BIGINT,
    },
    PROFILE_ID: {
      type: DataTypes.BIGINT,
    },
    CUSTOMER_NAME: {
      type: DataTypes.STRING,
    },
    CARD_CODE: {
      type: DataTypes.STRING,
    },
    COMPANY_CODE: {
      type: DataTypes.STRING,
    },
    MOBILE: {
      type: DataTypes.STRING,
    },
    STATUS: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    CREATE_BY: {
      type: DataTypes.DATE,
    },
    CREATE_DATE: {
      type: DataTypes.DATE,
    },
    UPDATE_BY: {
      type: DataTypes.DATE,
    },
    UPDATE_DATE: {
      type: DataTypes.DATE,
    },
  },
  {
    sequelize,
    timestamps: true,
    paranoid: false,
    createdAt: "CREATE_DATE",
    updatedAt: "UPDATE_DATE",
    deletedAt: false,
    freezeTableName: true,
  }
);

module.exports = CARD_ITEM;
