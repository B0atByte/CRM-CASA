const { DataTypes, BIGINT } = require("sequelize");
const sequelize = require("../config/connect");
const COUPON_ITEM = require("./coupon_item");

const COUPON = sequelize.define(
  "COUPON",
  {
    COUPON_ID: {
      primaryKey: true,
      autoIncrement: true,
      type: BIGINT,
    },
    BRAND_ID: {
      // multi-brand: which brand owns this coupon; null = all brands (Casa-only legacy)
      type: BIGINT,
    },
    COUPON_CODE: {
      type: DataTypes.STRING,
    },
    COUPON_NAME_TH: {
      type: DataTypes.STRING,
      length: 255,
    },
    COUPON_NAME_EN: {
      type: DataTypes.STRING,
      length: 255,
    },
    COUPON_CATAGORY: {
      type: DataTypes.INTEGER,
    },
    COUPON_TYPE: {
      type: DataTypes.STRING,
    },
    COUPON_START_DATE: {
      type: DataTypes.STRING,
    },
    COUPON_END_DATE: {
      type: DataTypes.STRING,
    },
    COUPON_DESC_TH: {
      type: DataTypes.TEXT,
    },
    COUPON_DESC_EN: {
      type: DataTypes.TEXT,
    },
    COUPON_IMAGE: {
      type: DataTypes.STRING,
    },
    COUPON_USE_POINT: {
      type: DataTypes.INTEGER,
    },
    COUPON_QUANTITY: {
      type: DataTypes.INTEGER,
    },
    COUPON_EFFECTIVE_DAY_TYPE: {
      type: DataTypes.STRING,
    },
    COUPON_EFFECTIVE_DAY: {
      type: DataTypes.STRING,
    },
    COUPON_REDEEM_LIMIT_TYPE_PER_CAMPAIGN: {
      type: DataTypes.STRING,
    },
    COUPON_REDEEM_LIMIT_PER_COMPAIGN: {
      type: DataTypes.INTEGER,
    },
    COUPON_REDEEM_LIMIT_TYPE: {
      type: DataTypes.STRING,
    },
    COUPON_REDEEM_LIMIT: {
      type: DataTypes.INTEGER,
    },
    COUPON_EXPIRE_DAY_TYPE: {
      type: DataTypes.STRING,
    },
    COUPON_EXPIRE_DATE: {
      type: DataTypes.DATE,
    },
    COUPON_EXPIRE_DAY: {
      type: DataTypes.INTEGER,
    },
    COUPON_NAMING_PREFIX_TYPE: {
      type: DataTypes.STRING,
    },
    COUPON_NAMING_PREFIX: {
      type: DataTypes.STRING,
    },
    COUPON_CODE_DIGIT_TYPE: {
      type: DataTypes.STRING,
    },
    COUPON_CODE_DIGIT: {
      type: DataTypes.INTEGER,
    },
    COUPON_STATUS: {
      type: DataTypes.STRING,
      defaultValue: "Unpublished",
    },
    PROFILE_LEVEL: {
      type: DataTypes.STRING,
    },
    COUPON_REMARK: {
      type: DataTypes.TEXT,
    },
    SOURCE: {
      type: DataTypes.INTEGER,
    },
    LOOP_SUN: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    LOOP_MON: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    LOOP_TUE: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    LOOP_WED: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    LOOP_THU: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    LOOP_FRI: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    LOOP_SAT: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    FLG_FULL: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    FLG_SCHEDULE: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    //jas and casa
    COUPON_NO: {
      type: DataTypes.INTEGER,
    },
    RECOMMENDED: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    COUPON_EFFECTIVE_TIME_TYPE: {
      type: DataTypes.STRING,
    },
    COUPON_EFFECTIVE_TIME_START: {
      type: DataTypes.STRING,
    },
    COUPON_EFFECTIVE_TIME_END: {
      type: DataTypes.STRING,
    },
    COUPON_EXPIRE_DATE_AFTER_REDEEM_TYPE: {
      type: DataTypes.STRING,
    },
    COUPON_EXPIRE_DATE_AFTER_REDEEM_DATE: {
      type: DataTypes.STRING,
    },
    COUPON_EXPIRE_DATE_AFTER_REDEEM_TIME: {
      type: DataTypes.STRING,
    },
    COUPON_EXPIRE_DATE_AFTER_REDEEM_DAY: {
      type: DataTypes.STRING,
    },
    COUPON_REDEEM_LIMIT_TYPE_PER_CAMPAIGN: {
      type: DataTypes.STRING,
    },
    COUPON_REDEEM_LIMIT_PER_COMPAIGN: {
      type: DataTypes.INTEGER,
    },
    //
    CREATE_BY: {
      type: DataTypes.INTEGER,
    },
    CREATE_DATE: {
      type: DataTypes.DATE,
    },
    UPDATE_BY: {
      type: DataTypes.INTEGER,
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

// NOTE: association defined in model/associations.js (requiring COUPON_ITEM here
// is circular -> COUPON_ITEM not ready -> "not a subclass of Sequelize.Model").
// COUPON.hasMany(COUPON_ITEM, {
//   foreignKey: "COUPON_ID",
//   sourceKey: "COUPON_ID",
// });
// COUPON_ITEM.belongsTo(COUPON, {
//   foreignKey: "COUPON_ID",
//   sourceKey: "COUPON_ID",
// });

module.exports = COUPON;
