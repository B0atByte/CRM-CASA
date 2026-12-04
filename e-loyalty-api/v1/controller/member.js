const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const COUPON = require("../model/coupon");
const COUPON_CATEGORY = require("../model/coupon_category");
const COUPON_ITEM = require("../model/coupon_item");
const COUPON_USAGE = require("../model/coupon_usage");
const NEW_PROMOTION = require("../model/new_promotion");
const PROFILE = require("../model/profile");
const REDEEM = require("../model/redeem");
module.exports.find_all = async (req, res) => {
  try {
    await PROFILE.findAll();
    // await COUPON.findAll();
    // await COUPON_ITEM.findAll();
    // await REDEEM.findAll();
    // await COUPON_CATEGORY.findAll();
    // await COUPON_USAGE.findAll();
    // await NEW_PROMOTION.findAll();
    
    return res.send(new SuccessResponse(true, 'success', null))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}