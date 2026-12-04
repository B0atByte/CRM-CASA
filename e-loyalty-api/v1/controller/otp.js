const jwt = require("jsonwebtoken");
const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const OTP = require("../model/otp");
const PROFILE = require("../model/profile");
const PROFILE_ACCOUNT = require("../model/profile_account");
const SMS_VERIFY = require("../model/sms_verify");
const { send_otp, random_code } = require("../service/otp");

module.exports.request_otp = async (req, res) => {
  try {
    const phone_number = req.body.phone_number
    const otp_ref = random_code(6);
    const otp_number = Math.floor(100000 + Math.random() * 900000);

    // save the OTP first so verify works even if the SMS send has a hiccup
    await SMS_VERIFY.create({
      VERIFY_CODE : otp_number,
      REF_CODE : otp_ref,
      MOBILE_NO : phone_number
    })

    // ThaiBulkSMS accepts 0xxxxxxxxx directly; dispatch by SMS_PROVIDER (stub locally)
    await send_otp(phone_number, otp_number, otp_ref)

    let response_object = {
      otp_ref : otp_ref,
      phone_number : phone_number
    }

    console.log('response_object ',response_object);

    return res.send(new SuccessResponse(true, 'success', response_object))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error))
  }
}

module.exports.verify_otp = async (req, res) => {
  let phone_number = req.body.phone_number ? req.body.phone_number : 0;
  let otp_ref = req.body.otp_ref ? req.body.otp_ref : 0;
  let otp = req.body.otp ? req.body.otp : 0;
  try {
    // if (!req.body.uid) {
    //   return res.send(new ErrorResponse(false, 400, 'UID not found in request body'))
    // }

    // check the phone too (the old query had a duplicate VERIFY_CODE key, so it
    // matched ref+code for ANY phone). Use the newest matching row.
    const sms_verify = await SMS_VERIFY.findOne({
      where: { MOBILE_NO: phone_number, REF_CODE: otp_ref, VERIFY_CODE: otp },
      order: [['CREATE_DATE', 'DESC']]
    });

    if (!sms_verify) {
      return res.send(new ErrorResponse(false, 400, 'OTP is wrong'))
    }

    // OTP valid for 5 minutes, and single use
    const ageMs = Date.now() - new Date(sms_verify.CREATE_DATE).getTime();
    if (ageMs > 5 * 60 * 1000) {
      return res.send(new ErrorResponse(false, 400, 'OTP expired'))
    }
    if (sms_verify.VERIFY_STATUS) {
      return res.send(new ErrorResponse(false, 400, 'OTP already used'))
    }

    sms_verify.VERIFY_STATUS = true
    await sms_verify.save()

    // const check_sms_verify = await SMS_VERIFY.findOne({
    //   where: {
    //     MOBILE_NO: phone_number,
    //     REF_CODE: otp_ref
    //   },
    //   attributes: ["ID_CARD"],
    //   order: [["CREATE_DATE", "DESC"]]
    // });

    // console.log('check_sms_verify : ', JSON.parse(JSON.stringify(check_sms_verify)));

    // const uid = jwt.decode(req.body.UID).sub;
    // console.log('uid : ',uid);

    // const profile = await PROFILE.findOne({
    //   where: {
    //     MOBILE_NO: phone_number,
    //     ID_CARD: check_sms_verify.ID_CARD
    //   },
    //   attributes: [
    //     "MemberID",
    //     "FIRST_NAME",
    //     "LAST_NAME",
    //     "GENDER",
    //     "BIRTHDATE",
    //     "ID_CARD",
    //     "MOBILE_NO"
    //   ],
    // });

    // await PROFILE_ACCOUNT.create({
    //   PROFILE_ID: profile.PROFILE_ID,
    //   SOCIAL_ID: "LINE",
    //   UID: uid
    // })


    return res.send(new SuccessResponse(true, 'success', null))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error))
  }
}