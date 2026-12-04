const { SuccessResponse, InternalErrorResponse } = require("../common/response")
const CASA_POS = require("../model/casa_pos")
const PROFILE = require("../model/profile")

module.exports.get_stamp_by_user = async (req, res) => {
  try {
    console.log(req.user);
    let user = await PROFILE.findByPk(req.user)
    let stamps = await CASA_POS.findAll({ where: { "JPOINT_MEMBER": user.MOBILE_NO, "STATUS_USED" : "AVAILABLE" }})
    return res.send(new SuccessResponse(true, 'get_my_coupon', stamps))
  } catch (error) {
    
    return res.send(new InternalErrorResponse(false, error))
  }
}