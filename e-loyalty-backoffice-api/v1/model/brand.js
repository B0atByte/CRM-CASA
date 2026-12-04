const { DataTypes, BIGINT } = require("sequelize");
const sequelize = require("../config/connect");

// BRAND: multi-brand master table (Casa Lapin, Ninetygram, Waterfoot, Takite, ...).
// New table -> sequelize.sync() creates it automatically. Existing BANNER/COUPON get
// a nullable BRAND_ID via ALTER (sync never alters existing tables). BRAND_ID null on a
// coupon/banner = applies to every brand (back-compat with current Casa-only data).
const BRAND = sequelize.define("BRAND", {
  BRAND_ID : {
    primaryKey : true,
    autoIncrement : true,
    type : BIGINT,
  },
  BRAND_CODE : {
    type : DataTypes.STRING,
  },
  BRAND_NAME_TH : {
    type : DataTypes.STRING,
    length : 255,
  },
  BRAND_NAME_EN : {
    type : DataTypes.STRING,
    length : 255,
  },
  BRAND_LOGO : {
    type : DataTypes.STRING,
  },
  BRAND_COLOR : {
    type : DataTypes.STRING,
  },
  BRANCH_URL : {
    // spec: Branch menu opens this brand's external branch-list link
    type : DataTypes.STRING,
  },
  IS_BEVERAGE : {
    // spec: only beverage brands join the stamp / reward-coupon program; admin toggles
    type : DataTypes.BOOLEAN,
    defaultValue : false,
  },
  SORT_ORDER : {
    type : DataTypes.INTEGER,
    defaultValue : 0,
  },
  STATUS : {
    type : DataTypes.STRING,
    defaultValue : "Published",
  },
  CREATE_BY : {
    type : DataTypes.INTEGER,
  },
  CREATE_DATE : {
    type : DataTypes.DATE,
  },
  UPDATE_BY : {
    type : DataTypes.INTEGER,
  },
  UPDATE_DATE : {
    type : DataTypes.DATE,
  },
}, {
  sequelize,
  timestamps: true,
  paranoid: false,
  createdAt: "CREATE_DATE",
  updatedAt: "UPDATE_DATE",
  deletedAt: false,
  freezeTableName: true,
});

module.exports = BRAND;
