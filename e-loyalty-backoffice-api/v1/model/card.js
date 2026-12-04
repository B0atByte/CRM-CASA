const { DataTypes } = require("sequelize");
const sequelize = require("../config/connect");
const CARD_ITEM = require("./card_item");

const CARD = sequelize.define(
  "CARD",
  {
    CARD_ID: {
      primaryKey: true,
      type: DataTypes.BIGINT,
      autoIncrement: true,
    },
    CARD_NAME_TH: {
      type: DataTypes.STRING,
    },
    CARD_NAME_EN: {
      type: DataTypes.STRING,
    },
    CARD_DESC_TH: {
      type: DataTypes.TEXT,
    },
    CARD_DESC_EN: {
      type: DataTypes.TEXT,
    },
    CARD_FRONT_IMAGE: {
      type: DataTypes.TEXT,
    },
    CARD_BACK_IMAGE: {
      type: DataTypes.TEXT,
    },
    CARD_EXPIRE_DATE: {
      type: DataTypes.STRING,
    },
    CARD_STATUS: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    CREATE_BY: {
      type: DataTypes.BIGINT,
    },
    CREATE_DATE: {
      type: DataTypes.DATE,
    },
    UPDATE_BY: {
      type: DataTypes.BIGINT,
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

CARD.hasMany(CARD_ITEM, { foreignKey: "CARD_ID", sourceKey: "CARD_ID" });
CARD_ITEM.belongsTo(CARD, {
  foreignKey: "CARD_ID",
  sourceKey: "CARD_ID",
});

module.exports = CARD;
