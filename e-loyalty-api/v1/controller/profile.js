const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const COUPON = require("../model/coupon");
const COUPON_CATEGORY = require("../model/coupon_category");
const COUPON_ITEM = require("../model/coupon_item");
const COUPON_USAGE = require("../model/coupon_usage");
const NEW_PROMOTION = require("../model/new_promotion");
const PROFILE = require("../model/profile");
const REDEEM = require("../model/redeem");
const { check_by_phone_number_and_identity, auth_jpoint } = require("../service/jpoint");

module.exports.find_all = async (req, res) => {
  try {
    await PROFILE.findAll();
    // await COUPON.findAll();
    // await COUPON_ITEM.findAll();
    // await REDEEM.findAll();
    // await COUPON_CATEGORY.findAll();
    // await COUPON_USAGE.findAll();
    // await NEW_PROMOTION.findAll();
    
    return res.send(new SuccessResponse(true, 'find_all success', null))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.create = async (req, res) => {
  try {
    return res.send(new SuccessResponse(true, 'profile create success', null))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.profile = async (req, res) => {
  try {
    console.log('========== [ profile ][ profile ][ start ] ==========');
    console.log('profile req', req.body);
    console.log('profile auth',req.user);
    const profile = await PROFILE.findByPk(req.user,{})
    // console.log('profile',profile);

    return res.send(new SuccessResponse(true, 'profile success', profile))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  } finally {
    console.log('========== [ profile ][ profile ][ end ] ==========');
  }
}

// POST /profile/update  -> customer edits own profile (self-service, no JVC).
// Only personal fields are editable. Auth/KYC fields (MOBILE_NO login key, ID_CARD,
// PASSPORT_NO, MEMBER_ID, grades, J-Point link) are NOT self-editable by design —
// changing the phone is an account-takeover vector and must go through OTP, not here.
module.exports.update_profile = async (req, res) => {
  try {
    const { first_name, last_name, email, gender, birthdate } = req.body;

    const patch = {};
    if (first_name !== undefined) patch.FIRST_NAME = first_name;
    if (last_name !== undefined) patch.LAST_NAME = last_name;
    if (gender !== undefined) patch.GENDER = gender;
    if (email !== undefined) {
      if (email !== '' && !/^\S+@\S+\.\S+$/.test(email))
        return res.send(new ErrorResponse(false, 400, 'invalid email', null));
      patch.EMAIL = email;
    }
    if (birthdate !== undefined) {
      const d = new Date(birthdate);
      if (isNaN(d.getTime()))
        return res.send(new ErrorResponse(false, 400, 'invalid birthdate', null));
      patch.BIRTHDATE = d;
    }

    if (Object.keys(patch).length === 0)
      return res.send(new ErrorResponse(false, 400, 'no editable field provided', null));

    const profile = await PROFILE.findByPk(req.user, {});
    if (!profile)
      return res.send(new ErrorResponse(false, 404, 'PROFILE Not Found', null));

    await PROFILE.update(patch, { where: { PROFILE_ID: req.user } });
    const updated = await PROFILE.findByPk(req.user, {});
    return res.send(new SuccessResponse(true, 'profile update success', updated));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.profile_jpoint = async (req, res) => {
  try {
    console.log('========== [ profile ][ profile ][ start ] ==========');
    console.log('profile req', req.body);
    console.log('profile auth',req.user);
    const profile = await PROFILE.findByPk(req.user,{})
    console.log('profile',profile);

    if (!profile) {
      return res.send(new ErrorResponse(false, 404, 'PROFILE Not Found'))
    } 

    const auth_result = await auth_jpoint();
    console.log('auth_result',auth_result);

    if (!auth_result) {
      return res.send(new ErrorResponse(false, 403, 'Forbidden'))
    }

    const access_token = auth_result.data.authToken

    let result = {}
    if (profile.ID_TYPE ==='idcard') {
      result = await check_by_phone_number_and_identity(access_token, profile.MOBILE_NO, profile.ID_CARD)
    } else {
      result = await check_by_phone_number_and_identity(access_token, profile.MOBILE_NO, profile.PASSPORT_NO)
    }

    result.profile_ref_code = profile.PROFILE_REF_CODE

    return res.send(new SuccessResponse(true, 'profile success', result))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  } finally {
    console.log('========== [ profile ][ profile ][ end ] ==========');
  }
}