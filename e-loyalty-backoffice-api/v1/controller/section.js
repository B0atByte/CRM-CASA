const bcrypt = require('bcryptjs')
const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const { synced } = require("../config/connect");
const ADMIN = require('../model/admin');
const PROFILE = require('../model/profile');
const SECTION = require('../model/section');
const BANNER = require('../model/banner');

synced
  .then(() => SECTION.bulkCreate([
    { PAGE: 'Home', SECTION_NAME: 'Promotion', CREATE_BY: 1 },
    { PAGE: 'Home', SECTION_NAME: 'News', CREATE_BY: 1 }
  ]))
  .then(() => console.log('Created first section'))
  .catch((error) => console.log('Already created first section '))

module.exports.find_all = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    let section = await SECTION.findAll({})

    return res.send(new SuccessResponse(true, 'success', section));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.get_section_banners = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    const sections = await SECTION.findAll({});
    let items = [];
    if (sections) {
      for (const section of sections) {
        const _sec = section.get();
        const countBanners = await BANNER.count({
          where: { SECTION_ID: _sec.SECTION_ID },
        });
        items.push({ ..._sec, ITEMS_NO: countBanners || 0 });
      }
    }

    return res.send(new SuccessResponse(true, "success", items));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};