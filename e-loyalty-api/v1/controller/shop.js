const { SuccessResponse, InternalErrorResponse } = require("../common/response");
const SHOP = require("../model/shop");

module.exports.find_all = async (req, res) => {
  try {
    let shops = await SHOP.findAll();
    // await COUPON.findAll();
    // await COUPON_ITEM.findAll();
    // await REDEEM.findAll();
    // await COUPON_CATEGORY.findAll();
    // await COUPON_USAGE.findAll();
    // await NEW_PROMOTION.findAll();
    
    return res.send(new SuccessResponse(true, 'shop find_all success', shops))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}