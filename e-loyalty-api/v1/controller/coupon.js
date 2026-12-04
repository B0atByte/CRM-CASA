const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const BANNER = require('../model/banner');
var fs = require('fs');
const COUPON = require("../model/coupon");
const COUPON_ITEM = require("../model/coupon_item");
const COUPON_REDEEM = require("../model/coupon_redeem");
const PROFILE = require("../model/profile");
const { burn_point, auth_jpoint, check_by_phone_number } = require("../service/jpoint");
const CASA_POS = require("../model/casa_pos");
const CARD_ITEM = require("../model/card_item");
const { thai_date, format_date_time, format_date } = require("../service/util");
const { literal, Op } = require("sequelize");
const { check_current_time_effective_period } = require("../service/coupon");
const moment = require("moment/moment");

const day_names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

module.exports.find_all = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    // console.log('find_all coupons',req.query);
    let limit = req.query.limit

    let current_date = new Date().toLocaleString('en-ZA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })

    const brandId = parseInt(req.query.brand, 10)
    let where = { COUPON_TYPE : ['2'], COUPON_STATUS : 'Published' }
    // multi-brand: a selected brand shows that brand's coupons + all-brand (BRAND_ID null) ones.
    // Guard against a missing/invalid brand (non-numeric -> NaN) so we never 500 on bad input.
    if (Number.isInteger(brandId) && brandId > 0) where.BRAND_ID = { [Op.or]: [brandId, null] }

    let coupons = await COUPON.findAll({
      where,
      limit : limit ? limit : 20,
      order : [['COUPON_ID', 'DESC']]
    })
    // console.log('find_all banners',JSON.parse(JSON.stringify(coupons)));

    return res.send(new SuccessResponse(true, 'success', coupons));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

// Home coupon list per spec:
//  - no brand selected -> up to 2 pinned (RECOMMENDED) + up to 4 latest = max 6
//  - brand selected     -> up to 6 latest of that brand (+ all-brand coupons), no pinning
module.exports.get_home_coupons = async (req, res) => {
  try {
    const brandId = parseInt(req.query.brand, 10)
    const hasBrand = Number.isInteger(brandId) && brandId > 0
    const base = { COUPON_TYPE: ['2'], COUPON_STATUS: 'Published' }
    if (hasBrand) base.BRAND_ID = { [Op.or]: [brandId, null] }

    let coupons
    if (hasBrand) {
      coupons = await COUPON.findAll({ where: base, order: [['COUPON_ID', 'DESC']], limit: 6 })
    } else {
      const pinned = await COUPON.findAll({ where: { ...base, RECOMMENDED: true }, order: [['COUPON_ID', 'DESC']], limit: 2 })
      const pinnedIds = pinned.map(c => c.COUPON_ID)
      const latest = await COUPON.findAll({
        where: { ...base, ...(pinnedIds.length ? { COUPON_ID: { [Op.notIn]: pinnedIds } } : {}) },
        order: [['COUPON_ID', 'DESC']],
        limit: 6 - pinned.length,
      })
      coupons = [...pinned, ...latest]
    }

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
      return res.send(new ErrorResponse(false, 400, 'invalid coupon id', null))

    let coupon = await COUPON.findOne({ where: { COUPON_ID: id }, raw: true })
    if (!coupon)
      return res.send(new ErrorResponse(false, 404, 'coupon not found', null))

    coupon.DISABLE = false
    let current_date = new Date();

    if (coupon.COUPON_EFFECTIVE_DAY_TYPE === 'custom') {
      const days = JSON.parse(coupon.COUPON_EFFECTIVE_DAY);
      let check = days.some(day => day === day_names[current_date.getDay()]);
      if (!check) {
        coupon.DISABLE = true
        return res.send(new SuccessResponse(true, 'success', coupon));
      }
    }

    if (coupon.COUPON_EFFECTIVE_TIME_TYPE === 'custom') {
      console.log('COUPON_EFFECTIVE_TIME_START',coupon.COUPON_EFFECTIVE_TIME_START);
      console.log('COUPON_EFFECTIVE_TIME_END',coupon.COUPON_EFFECTIVE_TIME_END);
      
      console.log(!check_current_time_effective_period(coupon.COUPON_EFFECTIVE_TIME_START, coupon.COUPON_EFFECTIVE_TIME_END));
      

      if (!check_current_time_effective_period(coupon.COUPON_EFFECTIVE_TIME_START, coupon.COUPON_EFFECTIVE_TIME_END)) {
        coupon.DISABLE = true
        return res.send(new SuccessResponse(true, 'success', coupon));
      }
    }

    let conditions_privilege = {}

    conditions_privilege.PROFILE_ID = req.user
    conditions_privilege.COUPON_ID = id

    let start_date;
    let end_date

    if (coupon.COUPON_REDEEM_LIMIT_TYPE === 'perDay') {
      start_date = `${format_date(new Date(current_date))} 00:00:00`;
      end_date = `${format_date(new Date(current_date))} 23:59:59`;
      conditions_privilege.REDEEM_DATE = {[Op.between]: [start_date, end_date]}
    }

    if (coupon.COUPON_REDEEM_LIMIT_TYPE === 'perWeek') {

      const first_date_of_week = new Date(current_date.getFullYear(), current_date.getMonth(), current_date.getDate() - current_date.getDay());

      const last_date_of_week = new Date(current_date.getFullYear(), current_date.getMonth(), current_date.getDate() + (6 - current_date.getDay()));

      start_date = `${format_date(new Date(first_date_of_week))} 00:00:00`;
      end_date = `${format_date(new Date(last_date_of_week))} 23:59:59`;

      conditions_privilege.REDEEM_DATE = {[Op.between]: [start_date, end_date]}
    }

    if (coupon.COUPON_REDEEM_LIMIT_TYPE === 'perMonth') {
      start_date = `${format_date(new Date(current_date.getFullYear(), current_date.getMonth(), 1))} 00:00:00`;
      end_date = `${format_date(new Date(current_date.getFullYear(), current_date.getMonth() + 1, 0))} 23:59:59`;

      console.log('first_date_of_month',start_date);
      console.log('last_date_of_month',end_date);
      
      // const startedDate = new Date(`${req.body.startDate} 00:00:00`);
      // const endDate = new Date(`${req.body.endDate} 23:59:59`);
      conditions_privilege.REDEEM_DATE = {[Op.between]: [start_date, end_date]}
    }

    console.log('COUPON_REDEEM_LIMIT_TYPE',coupon.COUPON_REDEEM_LIMIT_TYPE);
    
    
    console.log('conditions_privilege',conditions_privilege);
    
    let check_privilege = await COUPON_ITEM.findAll({ where : conditions_privilege, limit: coupon.COUPON_REDEEM_LIMIT }) 
    
    console.log('coupon.COUPON_REDEEM_LIMIT',coupon.COUPON_REDEEM_LIMIT);
    console.log('check_privilege.length',check_privilege.length);
    
    if (coupon.COUPON_REDEEM_LIMIT_TYPE !== 'noLimit') {
      
      if (check_privilege.length === coupon.COUPON_REDEEM_LIMIT) {
        coupon.DISABLE = true 
      } else {
        coupon.DISABLE = false;
      }
    }

    return res.send(new SuccessResponse(true, 'success', coupon));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.coupon_item = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    // console.log('coupon_item ----------------->');
    const { code } = req.params
    
    let coupon = await COUPON_ITEM.findOne({ where: { COUPON_CODE: code }, 
      include:  { 
        model : COUPON,
        where : {
          COUPON_STATUS : 'Published'
        }
      }
    })

    return res.send(new SuccessResponse(true, 'success', coupon));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.search_coupon = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    // console.log('search_coupon');
    // console.log('search_coupon',req.body);

    const { coupon_code } = req.body

    let member = await PROFILE.findByPk(req.user)
    console.log('member', JSON.parse(JSON.stringify(member)));
    if (!member) {
      return res.send(new ErrorResponse(false, 404, 'PROFILE Not Found'))
    }

    let coupon = await COUPON.findOne({ where: { COUPON_CODE: coupon_code }})

    const CURREN_DATE = new Date().getTime();

    let COUPON_EXPIRE_DATE

   
    if (coupon) {

      COUPON_EXPIRE_DATE = new Date(coupon.COUPON_END_DATE).getTime();

      if (CURREN_DATE > COUPON_EXPIRE_DATE) {
        return res.send(new ErrorResponse(false, 40010, 'Coupon Is Expire'))
      }

      return res.send(new SuccessResponse(true, 'success', { type : 'main', coupon}));
    }
    
    let coupon_item = await COUPON_ITEM.findOne({ where: { COUPON_CODE: coupon_code, PROFILE_ID: null, STATUS_USED: null }, 
      include :  { 
        model : COUPON
      }
    })

    console.log('coupon_item', JSON.parse(JSON.stringify(coupon_item)));

    if (coupon_item) {

      if (coupon_item.COUPON.COUPON_CATAGORY === 2) {
      

        const auth_result = await auth_jpoint();
        console.log('auth_result',auth_result);
  
        if (!auth_result) {
          return res.send(new ErrorResponse(false, 403, 'Forbidden'))
        }
  
        const access_token = auth_result.data.authToken
  
        let profile_jpoint = await check_by_phone_number(access_token, member.MOBILE_NO)
  
        console.log('profile_jpoint ---->',profile_jpoint);
  
        let point_amount = profile_jpoint.credits.find(
          (item) => item.creditType == "POINT"
        )
  
        console.log('point_amount ',point_amount);
  
        if (point_amount.creditAmount === 0 || coupon_item.COUPON.COUPON_USE_POINT > point_amount.creditAmount) {
          return res.send(new ErrorResponse(false, 40009, 'point not enough', null));
        }
  
        let result = await burn_point(access_token, member.MEMBER_ID, coupon_item.COUPON.COUPON_USE_POINT)
  
        console.log('result',result);
        
        if (!result.status) {
          return res.send(new InternalErrorResponse(false, error));
        }
      }

      COUPON_EXPIRE_DATE = new Date(coupon_item.COUPON.COUPON_END_DATE).getTime();

      if (CURREN_DATE > COUPON_EXPIRE_DATE) {
        return res.send(new ErrorResponse(false, 40010, 'Coupon Is Expire'))
      }

      coupon_item.PROFILE_ID = req.user
      coupon_item.save()
      
      return res.send(new SuccessResponse(true, 'success', { type : 'item', coupon_item} ));
    } 

    let member_card = await CARD_ITEM.findOne({
      where: { CARD_CODE: coupon_code, PROFILE_ID: null }
    })

    console.log('member_card',JSON.parse(JSON.stringify(member_card)));
    

    if (member_card) {

      member_card.PROFILE_ID = req.user
      member_card.save()

      return res.send(new SuccessResponse(true, 'success', { type : 'card', member_card} ));
    }

    return res.send(new ErrorResponse(false, 404, 'coupon not found', null));
    
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.redeem_coupon = async (req, res) => {

  let coupon_item  
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    let { id, type } = req.body
    console.log(req.body);
    // console.log('redeem_coupon',id);
    // console.log('redeem_coupon',req.user);

    // let coupon = await COUPON.findOne({ where: { COUPON_ID: id }})

    let member = await PROFILE.findByPk(req.user)
    console.log('member', JSON.parse(JSON.stringify(member)));
    if (!member) {
      return res.send(new ErrorResponse(false, 404, 'PROFILE Not Found'))
    }
    
    if (type !=='Stamp') {
      coupon_item = await COUPON_ITEM.findOne({ 
        where: { COUPON_ID: id, PROFILE_ID: null }, 
        limit: 1, 
        include:  { 
          model : COUPON
        }
      })
    } else {
      coupon_item = await COUPON_ITEM.findOne({ 
        where: { PROFILE_ID: null }, 
        limit: 1, 
        include:  { 
          model : COUPON,
          where : { COUPON_TYPE : '4' }
        }
      })
      id = coupon_item.COUPON_ID
    }


    console.log('redeem_coupon coupon_item ',JSON.parse(JSON.stringify(coupon_item)));

    if (!coupon_item) {
      return res.send(new ErrorResponse(false, 404, 'Coupon Sold Out'))
    }

    // Stamp reward requires >= 10 available stamps. Check BEFORE reserving the coupon
    // below, so an under-balance redeem never hands out the reward or leaves a dangling
    // reservation / COUPON_REDEEM row.
    if (type === 'Stamp') {
      const stamp_rows = await CASA_POS.findAll({ where: { JPOINT_MEMBER: member.MOBILE_NO, STATUS_USED: 'AVAILABLE' } })
      const stamp_total = stamp_rows.reduce((s, r) => s + (r.TOTAL_QTY || 0), 0)
      if (stamp_total < 10) {
        return res.send(new ErrorResponse(false, 40031, 'Not enough stamps', null))
      }
    }

    let count_redeemed  = await COUPON_ITEM.count({ where: { COUPON_ID: id, PROFILE_ID: req.user }})

    if (coupon_item.COUPON.COUPON_REDEEM_LIMIT_TYPE_PER_CAMPAIGN === 'limit') {
      if (count_redeemed >= coupon_item.COUPON.COUPON_REDEEM_LIMIT_PER_COMPAIGN) {
        return res.send(new ErrorResponse(false, 40030, 'Coupon limit reached'))
      } 
    }
    

    // Expiry check + J Point point-burn BEFORE reserving the coupon / writing COUPON_REDEEM.
    // The vendor order reserved first then burned, so a failed burn (e.g. not enough points)
    // left a dangling reservation + COUPON_REDEEM row and "stole" a coupon slot while charging
    // nothing. Reserve only after the burn succeeds, and pre-check the balance (as search_coupon does).
    const CURREN_DATE = new Date().getTime();
    const COUPON_EXPIRE_DATE = new Date(coupon_item.COUPON.COUPON_END_DATE).getTime();
    if (CURREN_DATE > COUPON_EXPIRE_DATE) {
      return res.send(new ErrorResponse(false, 40010, 'Coupon Is Expire'))
    }

    if (coupon_item.COUPON.COUPON_CATAGORY === 2) {
      const auth_result = await auth_jpoint();

      if (!auth_result) {
        return res.send(new ErrorResponse(false, 403, 'Forbidden'))
      }

      const access_token = auth_result.data.authToken

      const profile_jpoint = await check_by_phone_number(access_token, member.MOBILE_NO)
      const point_amount = profile_jpoint && profile_jpoint.credits
        ? profile_jpoint.credits.find((item) => item.creditType == "POINT")
        : null

      if (!point_amount || point_amount.creditAmount === 0 || coupon_item.COUPON.COUPON_USE_POINT > point_amount.creditAmount) {
        return res.send(new ErrorResponse(false, 40009, 'point not enough', null));
      }

      const result = await burn_point(access_token, member.MEMBER_ID, coupon_item.COUPON.COUPON_USE_POINT)
      if (!result.status) {
        return res.send(new ErrorResponse(false, 50000, 'Failed to send data.', null));
      }
    }

    // burn succeeded (or not a J Point coupon) -> reserve the coupon + log the redeem
    coupon_item.PROFILE_ID = req.user
    coupon_item.REDEEM_DATE = new Date()
    await coupon_item.save()

    await COUPON_REDEEM.create({
      COUPON_ID : id,
      PROFILE_ID : req.user,
      COUPON_ITEM_ID : coupon_item.COUPON_ITEM_ID,
      CREATE_BY : req.user,
      UPDATE_BY : req.user,
    })

    // console.log(count);
    // await 

    if (type ==='Stamp') {
      let items = await CASA_POS.findAll({ where : { "JPOINT_MEMBER": member.MOBILE_NO, "STATUS_USED" : "AVAILABLE"}, order : [['CASA_POS_ID', 'ASC']] })
      // console.log('items', JSON.parse(JSON.stringify(items)));
      let count = 0 
      let index = []
      for (const item of items) {
        if (count >= 10) break;  // >= not ===: a TOTAL_QTY>1 row can overshoot 10, which with === never breaks and burns ALL stamps
        count = count + item.TOTAL_QTY
        index.push(item.CASA_POS_ID)
      }
      console.log(count);
      console.log(index);
      await CASA_POS.update({
          STATUS_USED : "USED"
        },
        { 
          where : { CASA_POS_ID : index }
        })
    }
    
    let count  = await COUPON_ITEM.findAll({ where: { COUPON_ID: id, PROFILE_ID: null }})
    console.log('redeem_coupon count -------------------------->', count.length);
    console.log('redeem_coupon count COUPON_QUANTITY-------------------------->', coupon_item.COUPON.COUPON_QUANTITY);
    if (count.length === 0) {
      await COUPON.update({ FLG_FULL : true }, { where: { COUPON_ID: id }})
    }

    return res.send(new SuccessResponse(true, 'redeem_coupon success', coupon_item));
  } catch (error) {
    coupon_item.PROFILE_ID = null
    coupon_item.REDEEM_DATE = null
    await coupon_item.save()
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.usage_coupon = async (req, res) => {
  try {
    console.log(req.body);
    const { code } = req.body

    let coupon = await COUPON_ITEM.findOne({ 
      where : { 
        COUPON_CODE : code, 
        STATUS_USED : null
      }
    })
    if (!coupon) {
      return res.send(new ErrorResponse(false, 404, 'Coupon Not Found'))
    }
    coupon.STATUS_USED = 'USED'
    coupon.USED_DATE = new Date()
    coupon.UPDATE_BY = req.user
    coupon.save()

    return res.send(new SuccessResponse(true, 'usage_coupon success', coupon));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.get_my_coupon = async (req, res) => {
  console.log('-------------------------------- get_my_coupon ----------------------------');
  try {
    let coupons = await COUPON_ITEM.findAll({ where : { PROFILE_ID : req.user }, 
      include:  { 
        model : COUPON
      }
    })  

    let result = coupons.map(coupon => coupon.toJSON());

    const CURREN_DATE = new Date().getTime();
    const CURREN_DATE2 = moment().unix()
    

    for (const item of result) {

      item.DISABLE = false

      if (item.STATUS_USED ==='USED') {

        if (item.COUPON.COUPON_EXPIRE_DATE_AFTER_REDEEM_TYPE === 'limit') {
          
          let COUPON_EXPIRE_AFTER_REDEEM_DATE = item.REDEEM_DATE ? moment(item.REDEEM_DATE) : moment()

          COUPON_EXPIRE_AFTER_REDEEM_DATE = moment(COUPON_EXPIRE_AFTER_REDEEM_DATE).add(parseInt(item.COUPON.COUPON_EXPIRE_DATE_AFTER_REDEEM_DAY), 'days')

          item.EXPIRE_REDEEM_DATE_DISPLAY = thai_date(COUPON_EXPIRE_AFTER_REDEEM_DATE)

        }

        if (item.COUPON.COUPON_EXPIRE_DATE_AFTER_REDEEM_TYPE === 'custom') {

          let COUPON_EXPIRE_AFTER_REDEEM_DATE = moment(item.COUPON.COUPON_EXPIRE_DATE).format('YYYY-MM-DD HH:mm:ss')

          item.EXPIRE_REDEEM_DATE_DISPLAY = thai_date(COUPON_EXPIRE_AFTER_REDEEM_DATE)

        }  

        if (item.COUPON.COUPON_EXPIRE_DATE_AFTER_REDEEM_TYPE === 'withinADay') {
          
          let COUPON_EXPIRE_AFTER_REDEEM_DATE = moment(`${moment(item.REDEEM_DATE).format('YYYY-MM-DD')} ${item.COUPON.COUPON_EXPIRE_DATE_AFTER_REDEEM_TIME}:00`).format('YYYY-MM-DD HH:mm:ss')
          item.EXPIRE_REDEEM_DATE_DISPLAY = thai_date(COUPON_EXPIRE_AFTER_REDEEM_DATE)

        } 
        
        let COUPON_USED_DATE = moment(item.USED_DATE)
        
        let OUT_OF_TIME = (moment(COUPON_USED_DATE).unix() + 15 * 60000) < CURREN_DATE2
        
        if (OUT_OF_TIME) {
          item.DISABLE = true
        }
      }

      if (item.STATUS_USED ==='EXPIRE_REDEEM') {
        
        item.DISABLE = true
        item.STATUS_USED = 'EXPIRE_REDEEM'   

      }

      if (item.STATUS_USED !=='USED' && item.STATUS_USED !=='EXPIRE_REDEEM') {

        if (item.COUPON.COUPON_EXPIRE_DATE_AFTER_REDEEM_TYPE === 'limit') {
          
          let COUPON_EXPIRE_AFTER_REDEEM_DATE = item.REDEEM_DATE ? moment(item.REDEEM_DATE) : moment()

          COUPON_EXPIRE_AFTER_REDEEM_DATE = moment(COUPON_EXPIRE_AFTER_REDEEM_DATE).add(parseInt(item.COUPON.COUPON_EXPIRE_DATE_AFTER_REDEEM_DAY), 'days')
 
          let EXPIRE_REDEEM = moment(COUPON_EXPIRE_AFTER_REDEEM_DATE).unix() < CURREN_DATE2
  
          item.EXPIRE_REDEEM_DATE_DISPLAY = thai_date(COUPON_EXPIRE_AFTER_REDEEM_DATE)
  
          if (EXPIRE_REDEEM) {
            item.DISABLE = true
            item.STATUS_USED = 'EXPIRE_REDEEM'
            await COUPON_ITEM.update({ STATUS_USED: 'EXPIRE_REDEEM'}, { where: { COUPON_ITEM_ID: item.COUPON_ITEM_ID }})
          }
        }   
           
        if (item.COUPON.COUPON_EXPIRE_DATE_AFTER_REDEEM_TYPE === 'custom' && (item.STATUS_USED !=='USED' || item.STATUS_USED !=='EXPIRE_REDEEM')) {

          let COUPON_EXPIRE_AFTER_REDEEM_DATE = moment(item.COUPON.COUPON_EXPIRE_DATE).format('YYYY-MM-DD HH:mm:ss')

          console.log('!USED !EXPIRE_REDEEM COUPON_EXPIRE_AFTER_REDEEM_DATE custom',COUPON_EXPIRE_AFTER_REDEEM_DATE);
  
          item.EXPIRE_REDEEM_DATE_DISPLAY = thai_date(COUPON_EXPIRE_AFTER_REDEEM_DATE)

          let EXPIRE_REDEEM = moment(COUPON_EXPIRE_AFTER_REDEEM_DATE).unix() < CURREN_DATE2
  
          if (EXPIRE_REDEEM) {
            item.DISABLE = true
            item.STATUS_USED = 'EXPIRE_REDEEM'
            await COUPON_ITEM.update({ STATUS_USED: 'EXPIRE_REDEEM'}, { where: { COUPON_ITEM_ID: item.COUPON_ITEM_ID }})
          }
          
  
        }   

        if (item.COUPON.COUPON_EXPIRE_DATE_AFTER_REDEEM_TYPE === 'withinADay' && (item.STATUS_USED !=='USED' || item.STATUS_USED !=='EXPIRE_REDEEM')) {
          
          let COUPON_EXPIRE_AFTER_REDEEM_DATE = moment(`${moment(item.REDEEM_DATE).format('YYYY-MM-DD')} ${item.COUPON.COUPON_EXPIRE_DATE_AFTER_REDEEM_TIME}:00`).format('YYYY-MM-DD HH:mm:ss')
          
          item.EXPIRE_REDEEM_DATE_DISPLAY = thai_date(COUPON_EXPIRE_AFTER_REDEEM_DATE)
          
          let EXPIRE_REDEEM = moment(COUPON_EXPIRE_AFTER_REDEEM_DATE).unix() < CURREN_DATE2
  
          if (EXPIRE_REDEEM) {
            item.DISABLE = true
            item.STATUS_USED = 'EXPIRE_REDEEM'
            await COUPON_ITEM.update({ STATUS_USED: 'EXPIRE_REDEEM'}, { where: { COUPON_ITEM_ID: item.COUPON_ITEM_ID }})
          }
  
        }  
      }
  
    }


    // console.log('----------------------->',JSON.parse(JSON.stringify(coupons)));
    return res.send(new SuccessResponse(true, 'get_my_coupon', result))
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error))
  }
}

module.exports.get_my_coupon_by_id = async (req, res) => {
  console.log('-------------------------------- get_my_coupon_by_id ----------------------------');
  
  const { coupon_id } = req.params
  console.log('req.user',req.user);
  try {
    const cid = parseInt(coupon_id, 10)
    if (!Number.isInteger(cid) || cid <= 0)
      return res.send(new ErrorResponse(false, 400, 'invalid coupon_id', null))
    let coupons = await COUPON_ITEM.findAll({ where : { PROFILE_ID : req.user, COUPON_ID: cid },
      // include:  { 
      //   model : COUPON
      // }
    })  
    console.log('----------------------->',JSON.parse(JSON.stringify(coupons)));
    return res.send(new SuccessResponse(true, 'get_my_coupon_by_id', coupons))
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error))
  }
}