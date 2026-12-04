const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
var fs = require('fs');
const CARD = require("../model/card");
const CARD_ITEM = require("../model/card_item");
const XLSX = require('xlsx');
const sequelize = require("../config/connect");
const PROFILE = require("../model/profile");
const { hook_card } = require("../service/card");


module.exports.find_all = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    console.log('card find_all',req.query);
    console.log(req.user);
    // let limit = req.query.limit

    let member = await PROFILE.findByPk(req.user)
    console.log('member', JSON.parse(JSON.stringify(member)));
    if (!member) {
      return res.send(new ErrorResponse(false, 404, 'PROFILE Not Found'))
    } 

    let cards = await CARD_ITEM.findAll({ 
      where: {
        PROFILE_ID : req.user
      }, 
      include : {
        model : CARD,
        where : {
          CARD_STATUS : true
        }
      } 
    })
    console.log('card find_all',JSON.parse(JSON.stringify(cards)));

    // employee-check is an EXTERNAL service (CARD_URL). It must never break the
    // whole card list: if it is down/slow/misshaped, treat the member as a normal
    // (non-employee) customer so they still get their own cards.
    let employee = { data: { is_employee: false } }
    try {
      employee = await hook_card({ "idcard": member.ID_CARD })
    } catch (e) {
      console.log('[card] employee-check unavailable, treating as non-employee:', e.message)
    }

    if (employee?.data?.is_employee) {
      for (let index = 1; index <= 2; index++) {
        let card_design = await CARD.findOne({ where : {
          CARD_ID : index === 1 ? 3 : 6
        }})
        if (!card_design) continue
        cards.push({
          CARD_CODE : index === 1 ? `${employee.data.comcode}JHQ${employee.data.prs_no}` : `${employee.data.comcode}CBR${employee.data.prs_no}`,
          COMPANY_CODE : employee.data.comcode,
          CUSTOMER_NAME : employee.data.fullname,
          CARD_ID : card_design.CARD_ID,
          CARD : card_design
        })
        
      }
    }

    return res.send(new SuccessResponse(true, 'success', cards));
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

    console.log('find_one', id);
    console.log(req.user);

    let member = await PROFILE.findByPk(req.user)

    if (!member) {
      return res.send(new ErrorResponse(false, 404, 'PROFILE Not Found'))
    } 

    let card = await CARD_ITEM.findOne({ 
      where: {
        CARD_ID : id,
        PROFILE_ID : req.user
      }, 
      include : {
        model : CARD
      } 
    })

    if (id === 3 || id === 6) {
      let employee = { data: { is_employee: false } }
      try {
        employee = await hook_card({ "idcard": member.ID_CARD })
      } catch (e) {
        console.log('[card] employee-check unavailable, treating as non-employee:', e.message)
      }

      if (employee?.data?.is_employee) {
        let card_design = await CARD.findOne({ where : {
          CARD_ID : id
        }})
        if (!card_design) return res.send(new SuccessResponse(true, 'success', card));
        let prefix = employee.data.comcode.length === 2 ? `${employee.data.comcode}C` : `${employee.data.comcode}`
        card = {
          CARD_CODE : id === 3 ? `${prefix}JHQ${employee.data.prs_no}` : `${prefix}CBR${employee.data.prs_no}`,
          COMPANY_CODE : employee.data.comcode,
          CUSTOMER_NAME : employee.data.fullname,
          CARD_ID : card_design.CARD_ID,
          CARD : card_design
        }
      }
    }

    return res.send(new SuccessResponse(true, 'success', card));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}