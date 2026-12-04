const { InternalErrorResponse, SuccessResponse } = require("../common/response")
const CONSENT = require("../model/consent")
const { get_consent, accept_consent, get_consent_v2, accept_consent_v2 } = require("../service/consent")

module.exports.get_consent = async (req, res) => {
  try {
    console.log(req.body);
    const consent_name = req.body.consent
    const subject = req.body.subject

    let consent = await CONSENT.findOne({ where: { CONSENT_NAME: consent_name }})
    console.log(JSON.parse(JSON.stringify(consent)));

    const body = {
      subject: subject,
      consent_type: consent.CONSENT_TYPE,
      consent_id: consent.CONSENT_POINT_ID,
      company_id: consent.CONSENT_COMPANY,
      source: process.env.CONSENT_SOURCE,
    }
    
    let result = await get_consent(body)

    return res.send(new SuccessResponse(true, 'get_consent success', result))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error))
  }
}

module.exports.get_consent_v2 = async (req, res) => {
  try {
    console.log(req.body);
    const consent_name = req.body.consent
    const subject = req.body.subject

    let consent = await CONSENT.findOne({ where: { CONSENT_NAME: consent_name }})
    console.log(JSON.parse(JSON.stringify(consent)));

    const body = {
      subject: subject,
      consent_key: consent.CONSENT_POINT_ID,
      application: consent.CONSENT_APPLICATION,
      check : consent.CHECK,
      bundle : consent.BUNDLE
    }
    
    let result = await get_consent_v2(body, consent.CONSENT_API_KEY)

    return res.send(new SuccessResponse(true, 'get_consent success', result))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error))
  }
}

module.exports.accept_consent = async (req, res) => {
  try {
    console.log(req.body);

    const { consent, consent_id, phone_number, customer_name} = req.body

    let config_consent = await CONSENT.findOne({ where: { CONSENT_NAME: consent }})
    console.log(JSON.parse(JSON.stringify(config_consent)));

    const body = {
      consent_id: consent_id,
      subject: phone_number,
      subject_type: "mobile",
      customer_name: customer_name,
      source: process.env.CONSENT_SOURCE,
      company_id: config_consent.CONSENT_COMPANY
    }
    await accept_consent(body)

    return res.send(new SuccessResponse(true, 'accept_consent success', null))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error))
  }
}

module.exports.accept_consent_v2 = async (req, res) => {
  try {
    console.log(req.body);

    const { 
      consent, 
      consent_id, 
      first_name, 
      last_name, 
      mobile_no, 
      id_card, 
      note_1,
      email,
      request_number 
    } = req.body

    let config_consent = await CONSENT.findOne({ where: { CONSENT_NAME: consent }})

    const body = {
      consent_key: consent_id,
      application: config_consent.CONSENT_APPLICATION,
      id_card: id_card,
      first_name: first_name,
      last_name: last_name,
      mobile_no: mobile_no,
      email: email || "",
      note_1: note_1 || "",
      note_2: "",
      note_3: "",
      request_number: request_number || "",
      transaction_ref_1: "",
      transaction_ref_2: "",
      transaction_ref_3: ""
    }
    await accept_consent_v2(body, config_consent.CONSENT_API_KEY)

    return res.send(new SuccessResponse(true, 'accept_consent success', null))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error))
  }
}

module.exports.find_all = async (req, res) => {
  try {
    return res.send(new SuccessResponse(true, 'success', null))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error))
  }
}

module.exports.create_consent = async (req, res) => {
  try {
    console.log(req.body);
    const { consent_name, consent_type, consent_point_id } = req.body

    let consent = await CONSENT.create({CONSENT_NAME: consent_name, CONSENT_TYPE: consent_type, CONSENT_POINT_ID : consent_point_id })

    return res.send(new SuccessResponse(true, 'success', consent))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error))
  }
}