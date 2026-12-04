const jwt = require("jsonwebtoken");
const { Op, where } = require("sequelize");
const { SuccessResponse, InternalErrorResponse, ErrorResponse } = require("../common/response");
const sequelize = require("../config/connect");
const COUPON = require("../model/coupon");
const COUPON_ITEM = require("../model/coupon_item");
const PROFILE = require("../model/profile");
const PROFILE_ACCOUNT = require("../model/profile_account");
const SMS_VERIFY = require("../model/sms_verify");
const { auth_jpoint, check_by_phone_number, check_by_phone_number_and_identity, register_jpoint } = require("../service/jpoint");
const { generate_code } = require("../service/util");
const { verify_line_id_token } = require("../service/line");

module.exports.auth = (req, res, next) => {
  console.log('========== [ auth ][ auth ][ start ] ==========');
  try {
    // console.log('auth req.headers',req.headers);
    let { authorization } = req.headers
    // console.log('auth authorization',authorization);

    if (!authorization || authorization === undefined || authorization === 'Bearer undefined' || authorization === 'Bearer null') {
      return res.send(new ErrorResponse(false, 401, 'Unauthorized', null))
    }

    const decoded = jwt.verify(authorization.substring(7), process.env.JWT_TOKEN)
    // console.log('auth decoded',decoded);

    // console.log('auth decoded',decoded.exp);
    // if (decoded.exp) {

    // }
    let subject = +decoded.sub
    if (isNaN(subject)) return res.send(new ErrorResponse(false, 401, 'Unauthorized', null))

    req.user = subject

    next();
  } catch (error) {
    console.log(error);
    // was `return new InternalErrorResponse(...)` WITHOUT res.send -> a malformed
    // Bearer token made the request hang with no response. Reply 401 instead.
    return res.send(new ErrorResponse(false, 401, 'Unauthorized', null));
  } finally {
    console.log('========== [ auth ][ auth ][ end ] ==========');
  }
}

module.exports.login = async (req, res) => {
  console.log('========== [ auth ][ login ][ start ] ==========');
  try {
    let response = {
      is_member: false,
      access_token: null,
      expires_in: null,
      token_type: null,
      user: null
    };
    console.log(req.body);
    const uuid = req.body.uuid
    // Verify the LINE ID token with LINE (signature + audience) instead of
    // trusting a client-supplied JWT. Only enforced when LINE_CHANNEL_ID is set,
    // so local/test flows without a real channel still work.
    let decode_uuid;
    if (process.env.LINE_CHANNEL_ID) {
      decode_uuid = await verify_line_id_token(req.body.uuid);
      if (!decode_uuid || !decode_uuid.sub) {
        return res.send(new ErrorResponse(false, 401, 'Invalid LINE token'))
      }
    } else {
      decode_uuid = jwt.decode(req.body.uuid);
    }
    console.log('decode_uuid : ',decode_uuid);
    const ref_code = req.body.ref_code ?? null;
    const social_id = req.body.social_id;

    // Two ways to log in:
    //  (A) Fresh OTP: a verified SMS_VERIFY row for ref_code -> look up the
    //      profile by that phone and (re)link this LINE UID to it. Used on
    //      first sign-up / phone (re)verification.
    //  (B) Returning member: no fresh OTP, but this LINE account is already
    //      linked to a profile (PROFILE_ACCOUNT with matching SOCIAL_ID + UID).
    //      Log in straight away so members don't have to re-OTP every time they
    //      open the CRM. OTP stays required only for first-time linking.
    //      In production the LINE token is signature/audience-verified
    //      (verify_line_id_token), so decode_uuid.sub is an authentic identity.
    const sms_verify = ref_code
      ? await SMS_VERIFY.findOne({ where: { REF_CODE: ref_code, VERIFY_STATUS: true } })
      : null;

    let resolved_profile_id = null;

    if (sms_verify) {
      // --- (A) OTP path: link / verify by phone ---
      const profile = await PROFILE.findOne({ where: { MOBILE_NO: sms_verify.MOBILE_NO } });
      console.log('profile ', JSON.parse(JSON.stringify(profile)));

      if (!profile) {
        return res.send(new ErrorResponse(false, 404, 'Not Member'))
      }

      let check_exist_profile = await PROFILE_ACCOUNT.findOne({
        where: { PROFILE_ID: profile.PROFILE_ID },
      });
      console.log('check_exist_profile ', JSON.parse(JSON.stringify(check_exist_profile)));

      if (check_exist_profile && check_exist_profile.UID !== decode_uuid.sub) {
        console.log('check_exist_profile.UID !== decode_uuid.sub');
        await PROFILE_ACCOUNT.update({ UID: decode_uuid.sub, RENEW_UID: true }, {
          where: { PROFILE_ACCOUNT_ID: check_exist_profile.PROFILE_ACCOUNT_ID }
        })
      }

      const profile_account = await PROFILE_ACCOUNT.findAll({
        where: { SOCIAL_ID: social_id, UID: decode_uuid.sub },
        attributes: ["PROFILE_ID"]
      });
      console.log('profile_account ', JSON.parse(JSON.stringify(profile_account)));

      const find_profile = profile_account.find(item => item.PROFILE_ID == profile.PROFILE_ID);
      if (!find_profile) {
        return res.send(new ErrorResponse(false, 400, 'Not Member'))
      }
      resolved_profile_id = find_profile.PROFILE_ID;
    } else {
      // --- (B) Returning member by linked LINE UID (no OTP) ---
      const linked = await PROFILE_ACCOUNT.findOne({
        where: { SOCIAL_ID: social_id, UID: decode_uuid.sub },
        attributes: ["PROFILE_ID"]
      });
      console.log('linked by UID ', JSON.parse(JSON.stringify(linked)));
      if (!linked) {
        // this LINE account isn't linked yet -> client sends them to verify_phone
        return res.send(new ErrorResponse(false, 400, 'Not Member'))
      }
      resolved_profile_id = linked.PROFILE_ID;
    }

		let access_token = jwt.sign({ sub: resolved_profile_id }, process.env.JWT_TOKEN, { expiresIn: "90 days" })


    const decodeAccess_token = jwt.decode(access_token);
    console.log('decodeAccess_token : ',decodeAccess_token);
    console.log('resolved_profile_id : ',resolved_profile_id);

    const profile_user = await PROFILE.findByPk(resolved_profile_id)

    if (profile_user.PROFILE_REF_CODE === '' || profile_user.PROFILE_REF_CODE === null) {
      profile_user.PROFILE_REF_CODE = await generate_code(8)
    }
    profile_user.LAST_LOGIN  = new Date();
    profile_user.save()

    response.is_member = true
    response.access_token = access_token
    response.expires_in = decodeAccess_token.exp
    response.token_type = "Bearer",
    response.profile = profile_user

    return res.send(new SuccessResponse(true, 'login success', response))
  } catch (error) {
    console.log('login', error);
    return res.send(new InternalErrorResponse(false, error))
  } finally {
    console.log('========== [ auth ][ login ][ end ] ==========');
  }
}

module.exports.verify_phone_number = async (req, res) => {
  console.log('========== [ auth ][ verify_phone_number ][ start ] ==========');
  try {
    console.log('verify_phone_number');
    const { phone_number } = req.body
    // const auth_result = await auth_jpoint();
    // console.log('auth_result',auth_result);

    // if (!auth_result) {
    //   return res.send(new ErrorResponse(false, 403, 'Forbidden'))
    // }

    // const access_token = auth_result.data.authToken

    // const verify = await check_by_phone_number(access_token, phone_number)

    const verify = await PROFILE.findOne({ where: {
      "MOBILE_NO": phone_number
    }})
    
    console.log('verify', JSON.parse(JSON.stringify(verify)));
    
    if (!verify) {
      return res.send(new ErrorResponse(false, 404, 'phone_number not found'))
    }
    return res.send(new SuccessResponse(true, 'success', verify))
  } catch (error) {
    console.log('verify_phone_number', error);
    return res.send(new InternalErrorResponse(false, error))
  } finally {
    console.log('========== [ auth ][ verify_phone_number ][ end ] ==========');
  }
}

module.exports.verify_phone_number_and_identity = async (req, res) => {
  console.log('========== [ auth ][ verify_phone_number_and_identity ][ start ] ==========');

  try {
    // console.log('verify_phone_number_and_identity');
    // console.log('verify_phone_number_and_identity',req.body);
    const { phone_number, id_type, social_id, id_card, passport  } = req.body
    console.log(req.body);
    
    const identity = id_type ==='idcard' ? req.body.id_card : req.body.passport

    const decodeUID = process.env.LINE_CHANNEL_ID
      ? await verify_line_id_token(req.body.uuid)
      : jwt.decode(req.body.uuid);
    if (process.env.LINE_CHANNEL_ID && (!decodeUID || !decodeUID.sub)) {
      return res.send(new ErrorResponse(false, 401, 'Invalid LINE token'))
    }
    // console.log('decodeUID ',decodeUID);

    // const auth_result = await auth_jpoint();
    // console.log('auth_result',auth_result);

    // if (!auth_result) {
    //   return res.send(new ErrorResponse(false, 403, 'Forbidden'))
    // }

    // const access_token = auth_result.data.authToken

    // const verify = await check_by_phone_number_and_identity(access_token, phone_number, identity)
    let where_condition = {
      "MOBILE_NO": phone_number
    }

    if (id_type === 'idcard') {
      where_condition['ID_CARD'] = identity
    } else {
      where_condition['PASSPORT_NO'] = passport
    }

    const verify = await PROFILE.findOne({ where: where_condition })
    
    // console.log('verify_phone_number_and_identity ',verify);
    if (!verify) {
      return res.send(new ErrorResponse(false, 404, 'User Not Found'))
    }
    // const verify = await PROFILE.findOne({ where: { "MOBILE_NO" : mobile_no }})

    // const check_profile = await PROFILE.findOne({ where: { MEMBER_ID : verify.accountNumber }})

    // if (!check_profile) {
      
    //   const profile = await PROFILE.create({
    //     MEMBER_ID  : verify.accountNumber,
    //     MOBILE_NO  : verify.telephone,
    //     FIRST_NAME  : verify.firstName,
    //     LAST_NAME  : verify.lastName,
    //     BIRTHDATE  : new Date(verify.dateOfBirth),
    //     GENDER  : verify.gender,
    //     EMAIL  : verify.email,
    //     PROFILE_LEVEL  : verify.tier.name,
    //     ID_TYPE  : id_type,
    //     ID_CARD : id_card,
    //     PASSPORT_NO  : passport,
    //     PROFILE_REF_CODE : await generate_code(8)
    //   })

    //   await PROFILE_ACCOUNT.create({
    //     PROFILE_ID: profile.PROFILE_ID,
    //     SOCIAL_ID: social_id,
    //     UID: decodeUID.sub
    //   })


    // } else {

    //   await PROFILE.update({
    //     MOBILE_NO  : verify.telephone,
    //     FIRST_NAME  : verify.firstName,
    //     LAST_NAME  : verify.lastName,
    //     BIRTHDATE  : new Date(verify.dateOfBirth),
    //     GENDER  : verify.gender,
    //     EMAIL  : verify.email,
    //     PROFILE_LEVEL  : verify?.tier?.name
    //   }, { where : { MEMBER_ID : verify.accountNumber}})

    // }

    return res.send(new SuccessResponse(true, 'success', verify))
  } catch (error) {
    console.log('verify_phone_number_and_identity', error);
    return res.send(new InternalErrorResponse(false, error))
  } finally {

    console.log('========== [ auth ][ verify_phone_number_and_identity ][ end ] ==========');
  }
}

module.exports.register = async (req , res) => {
  console.log('========== [ auth ][ register ][ start ] ==========');
  try {
    // console.log('register', req.body);
    const { first_name, last_name, gender, birth_date, email, id_type, id_card, passport, phone_number, ref_code, uid, shop_id, need_register_jpoint } = req.body
    console.log('register req.body ', req.body);

    const identity = id_type ==='idcard' ? id_card : passport

    let where_exist_identity = {}
    let where_condition = {
      "MOBILE_NO": phone_number
    }

    if (id_type === 'idcard') {
      where_condition['ID_CARD'] = id_card
      where_exist_identity['ID_CARD'] = id_card
    } else {
      where_condition['PASSPORT_NO'] = passport
      where_exist_identity['PASSPORT_NO'] = passport
    }

    const check_exist_identity = await PROFILE.findOne({ where: where_exist_identity})

    if (check_exist_identity) {
      return res.send(new ErrorResponse(false, 409, 'Exist Identity'));
    }

    const check_exist_member = await PROFILE.findOne({ where: where_condition })

    const decodeUID = process.env.LINE_CHANNEL_ID
      ? await verify_line_id_token(req.body.uuid)
      : jwt.decode(req.body.uuid);
    console.log(decodeUID);

    if (!decodeUID || !decodeUID.sub) {
      return res.send(new ErrorResponse(false, process.env.LINE_CHANNEL_ID ? 401 : 400, 'Invalid LINE token'));
    }

    if (check_exist_member) {
      return res.send(new ErrorResponse(false, 409, 'Exist Member'));
    }
    
    let profile = await PROFILE.create({
      MEMBER_ID  : null,
      MOBILE_NO  : phone_number,
      FIRST_NAME  : first_name,
      LAST_NAME  : last_name,
      BIRTHDATE  : new Date(birth_date),
      GENDER  : gender,
      EMAIL  : email,
      // PROFILE_LEVEL  : result_register?.tier?.name,
      ID_TYPE  : id_type,
      ID_CARD  : id_card,
      PASSPORT_NO  : passport,
      SHOP_ID : shop_id,
      PROFILE_REF_BY : ref_code,
      PROFILE_REF_CODE : await generate_code(8),
      CONNECT_JPOINT : false
    })

    await PROFILE_ACCOUNT.create({
      PROFILE_ID: profile.PROFILE_ID,
      SOCIAL_ID: "LINE",
      UID: decodeUID.sub
    })

    let result_register


    if (need_register_jpoint) {
      const auth_result = await auth_jpoint();
      console.log('auth_result',auth_result);

      if (auth_result) {
        const access_token = auth_result.data.authToken
        const verify = await check_by_phone_number_and_identity(access_token, phone_number, identity)

        console.log('connect_jpoint verify',verify);
        console.log(Object.keys(verify).length !== 0);
        
        if (Object.keys(verify).length !== 0) {
          profile.MEMBER_ID = verify.accountNumber
          profile.CONNECT_JPOINT = true
          await profile.save()
        } else {
          console.log('else ');
          
          result_register = await register_jpoint(access_token, first_name, last_name, gender, birth_date, email, id_type, id_card, passport, phone_number, ref_code);
          console.log('connect_jpoint result_register',result_register);
          
          if (result_register) {
            profile.MEMBER_ID = result_register.accountNumber
            profile.CONNECT_JPOINT = true
            await profile.save()
          } 
        }
        
      }
    }
    

    if (ref_code) {
      // profile.PROFILE_REF_CODE
      let ref_by = await PROFILE.findOne({ where : { PROFILE_REF_CODE: ref_code }})
      console.log('ref_by',ref_by);
      if (ref_by) {
        let coupon_item  

        coupon_item = await COUPON_ITEM.findAll({ 
          where: { PROFILE_ID: null }, 
          limit: 2, 
          include:  { 
            model : COUPON,
            where: { COUPON_NAME_TH: 'Friend Get Friend' }
          }
        })

        let index = 0

        if (coupon_item.length != 2) return res.send(new SuccessResponse(true, 'register success', profile))

        for (const item of coupon_item) {
          index++
          if (index === 1) {
            await COUPON_ITEM.update({ PROFILE_ID : profile.PROFILE_ID }, { where: { COUPON_ITEM_ID : item.COUPON_ITEM_ID }})
          } else {
            await COUPON_ITEM.update({ PROFILE_ID : ref_by.PROFILE_ID }, { where: { COUPON_ITEM_ID : item.COUPON_ITEM_ID }})
          }
        }
      }
    }


    return res.send(new SuccessResponse(true, 'register success', profile))
  } catch (error) {
    console.log('register', error);
    return res.send(new InternalErrorResponse(false, error))
  } finally {
    console.log('========== [ auth ][ register ][ end ] ==========');
  }
}

module.exports.connect_jpoint = async (req , res) => {
  try {
    
    console.log('========== [ auth ][ connect_jpoint ][ start ] ==========');
    console.log(req.user);
    
    const { phone_number, id_type, id_card, passport  } = req.body
    const identity = id_type ==='idcard' ? id_card : passport
    console.log(req.body);
    
    // console.log('decodeUID ',decodeUID);

    const auth_result = await auth_jpoint();
    // console.log('auth_result',auth_result);

    const profile = await PROFILE.findOne({ where : {
      MOBILE_NO : phone_number
    }})

    console.log('Profile',JSON.parse(JSON.stringify(profile)));
    

    if (!auth_result) {
      return res.send(new ErrorResponse(false, 403, 'Forbidden'))
    }

    const access_token = auth_result.data.authToken

    const verify = await check_by_phone_number_and_identity(access_token, phone_number, identity)

    console.log('connect_jpoint verify',verify);
    console.log(Object.keys(verify).length !== 0);
    
    

    if (Object.keys(verify).length !== 0) {
      profile.MEMBER_ID = verify.accountNumber
      profile.CONNECT_JPOINT = true
      await profile.save()
    } else {
      console.log('else ');
      
      let result_register = await register_jpoint(access_token, profile.FIRST_NAME, profile.LAST_NAME, profile.GENDER, profile.BIRTHDATE, profile.EMAIL, id_type, id_type ==='idcard' ? id_card: '' , id_type ==='passport' ? passport: '', phone_number);
      console.log('connect_jpoint result_register',result_register);
      
      if (result_register) {
        profile.MEMBER_ID = result_register.accountNumber
        profile.CONNECT_JPOINT = true
        await profile.save()
      } else {
        return res.send(new ErrorResponse(false, 'connect_jpoint error', result_register))
      }
      
    }
    
    return res.send(new SuccessResponse(true, 'connect_jpoint success', verify))
  } catch (error) {
    console.log(error);
    
  } finally {
    console.log('========== [ auth ][ connect_jpoint ][ end ] ==========');
  }
}