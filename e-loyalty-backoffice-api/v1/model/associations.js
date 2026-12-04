// Model associations that can't live inside the model files because the two
// models require() each other (circular). coupon.js <-> coupon_item.js: whichever
// loads second gets a half-built partner, so COUPON.hasMany(COUPON_ITEM) inside
// coupon.js throws "not a subclass of Sequelize.Model".
//
// This file is required ONCE at startup (index.js, after require('./v1') has loaded
// every controller -> every model), so both models are fully in the require cache
// and complete here. It only wires the association for query-time includes; it does
// not change the schema (sync already ran).
const COUPON = require("./coupon");
const COUPON_ITEM = require("./coupon_item");
// BRAND: required here so the model is registered at startup and sequelize.sync() creates its table
require("./brand");

COUPON.hasMany(COUPON_ITEM, { foreignKey: "COUPON_ID", sourceKey: "COUPON_ID" });
COUPON_ITEM.belongsTo(COUPON, { foreignKey: "COUPON_ID", sourceKey: "COUPON_ID" });

module.exports = {};
