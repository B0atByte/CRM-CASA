const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const BANNER = require('../model/banner');
var fs = require('fs');
const COUPON = require("../model/coupon");
const COUPON_ITEM = require("../model/coupon_item");
const COUPON_REDEEM = require("../model/coupon_redeem");

module.exports.find_all = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    console.log('find_all coupons',req.query);
    let limit = req.query.limit

    let coupons = await COUPON.findAll({ 
      where : { COUPON_TYPE : ['1','2'] },
      limit : limit ? limit : 10
    })
    console.log('find_all banners',JSON.parse(JSON.stringify(coupons)));

    let current_date = new Date().getTime()
    coupons = coupons.filter(o => (
      current_date < new Date(o.COUPON_EXPIRE_DATE).getTime()
    ))

    return res.send(new SuccessResponse(true, 'success', coupons));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.find_one = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    const id = parseInt(req.params.id, 10)
    if (!Number.isInteger(id) || id <= 0)
      return res.send(new ErrorResponse(false, 400, 'invalid id', null))

    let coupon = await COUPON.findOne({ where: { COUPON_ID: id }})

    return res.send(new SuccessResponse(true, 'success', coupon));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}