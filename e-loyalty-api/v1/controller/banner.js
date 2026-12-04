const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const BANNER = require('../model/banner');
var fs = require('fs');

module.exports.find_all = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    // console.log(req.params);
    const section = req.params.section
    const { order } = req.query

    let banners = await BANNER.findAll({ where : { SECTION_ID : section, STATUS : 'Published' } , order: [ ['BANNER_ID', order]]  })
    // console.log('find_all banners',JSON.parse(JSON.stringify(banners)));

    return res.send(new SuccessResponse(true, 'success', banners));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.find_one = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    let banner = await BANNER.find({ })

    return res.send(new SuccessResponse(true, 'success', banner));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.create_banner = async (req, res) => {
  try {
    // console.log('banner create');
    // console.log('banner create req.user',req.user);
    // console.log('banner create req.user',req.user);

    // console.log('banner create_banner',req.body);
    const { section, banner_name_th, banner_name_en, period_type, period_from, period_to, banner_action, banner_url} = req.body
    // console.log('banner create_banner',req.files);
		const file = Buffer.from(req.files[0].buffer); 
		const original_name = Buffer.from(req.files[0].originalname); 
    // console.log(file);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const filename = `${uniqueSuffix}${original_name}`;

    if (file) {
			fs.writeFileSync(`./files/banners/${filename}`, file);
		} else {
			return res.status(500).send('Internal Error')
		}

    await BANNER.create({
      SECTION_ID: parseInt(section),
      BANNER_NAME_TH : banner_name_th,
      BANNER_NAME_EN : banner_name_en,
      BANNER_IMAGE: filename,
      PERIOD_TYPE: period_type,
      PERIOD_FROM: period_from ? period_from : null,
      PERIOD_TO: period_to ? period_to : null,
      BANNER_ACTION: banner_action,
      BANNER_URL: banner_url,
      STATUS: 'Unpublished',
      CREATE_BY: req.user,
    })

    return res.send(new SuccessResponse(true, 'success', null));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
}