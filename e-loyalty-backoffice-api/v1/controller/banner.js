const bcrypt = require("bcryptjs");
const {
  InternalErrorResponse,
  SuccessResponse,
  ErrorResponse,
} = require("../common/response");
const { synced } = require("../config/connect");
const ADMIN = require("../model/admin");
const BANNER = require("../model/banner");
const PROFILE = require("../model/profile");
const { pagination } = require("../service/pagination");
var fs = require("fs");
const { Op } = require("sequelize");

module.exports.find_all = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    console.log(req.params);
    const section = req.params.section;

    let banners = await BANNER.findAll({ where: { SECTION_ID: section } });
    console.log("find_all banners", JSON.parse(JSON.stringify(banners)));

    return res.send(new SuccessResponse(true, "success", banners));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.find_one = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    const banner_id = parseInt(req.params.banner_id, 10);
    if (!Number.isInteger(banner_id) || banner_id <= 0)
      return res.send(new ErrorResponse(false, 400, "invalid banner_id", null));

    let banner = await BANNER.findByPk(banner_id, {});

    return res.send(new SuccessResponse(true, "success", banner));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.create_banner = async (req, res) => {
  try {
    console.log("banner create");
    console.log("banner create req.user", req.user);
    console.log("banner create req.user", req.user);

    console.log("banner create_banner", req.body);
    const {
      section,
      banner_name_th,
      banner_name_en,
      period_type,
      period_from,
      period_to,
      banner_action,
      banner_url,
    } = req.body;
    console.log("banner create_banner", req.files);
    const file = Buffer.from(req.files[0].buffer);
    const original_name = Buffer.from(req.files[0].originalname);
    console.log(file);
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const filename = `${uniqueSuffix}${original_name}`;

    if (file) {
      fs.writeFileSync(`./files/banners/${filename}`, file);
    } else {
      return res.status(500).send("Internal Error");
    }

    await BANNER.create({
      SECTION_ID: parseInt(section),
      BANNER_NAME_TH: banner_name_th,
      BANNER_NAME_EN: banner_name_en,
      BANNER_IMAGE: filename,
      PERIOD_TYPE: period_type,
      PERIOD_FROM: period_from ? period_from : null,
      PERIOD_TO: period_to ? period_to : null,
      BANNER_ACTION: banner_action,
      BANNER_URL: banner_url,
      STATUS: "Unpublished",
      CREATE_BY: req.user,
    });

    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.update_banner = async (req, res) => {
  try {
    console.log("banner update");
    console.log("banner update req.user", req.user);

    console.log("banner update_banner", req.body);
    const {
      banner_id,
      section,
      banner_name_th,
      banner_name_en,
      period_type,
      period_from,
      period_to,
      banner_action,
      banner_url,
    } = req.body;
    console.log("banner update_banner");
    let file;
    let uniqueSuffix;
    let filename;
    let object_update = {};

    if (req.files && req.files.length > 0) {
      file = Buffer.from(req.files[0].buffer);
      uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      filename = `${uniqueSuffix}.${req.files[0].originalname.substring(
        req.files[0].originalname.indexOf(".") + 1
      )}`;
      object_update.BANNER_IMAGE = filename;
    }

    if (file) {
      fs.writeFileSync(`./files/banners/${filename}`, file);
    }

    (object_update.SECTION_ID = parseInt(section)),
      (object_update.BANNER_NAME_TH = banner_name_th),
      (object_update.BANNER_NAME_EN = banner_name_en),
      (object_update.PERIOD_TYPE = period_type),
      (object_update.PERIOD_FROM = period_from ? period_from : null),
      (object_update.PERIOD_TO = period_to ? period_to : null),
      (object_update.BANNER_ACTION = banner_action),
      (object_update.BANNER_URL = banner_url),
      (object_update.CREATE_BY = req.user),
      await BANNER.update(object_update, {
        where: { BANNER_ID: banner_id },
      });

    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.change_status = async (req, res) => {
  try {
    console.log("banner change_status");
    console.log("banner change_status req.user", req.user);

    console.log("banner change_status_banner", req.body);
    const { banner_id, banner_status } = req.body;
    console.log("banner change_status_banner");

    await BANNER.update(
      {
        STATUS: banner_status,
      },
      {
        where: { BANNER_ID: banner_id },
      }
    );

    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.search_banner_by_section_id = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    const section_id = req.body.section_id;
    const page = req.body.page || 1;
    const create_period = req.body.create_period;
    const banner_action = req.body.banner_action;

    if (!section_id)
      return res.send(
        new ErrorResponse(false, 400, "section_id not found", null)
      );

    let where = {
      SECTION_ID: section_id,
      ...(create_period?.start_date &&
        create_period?.end_date && {
          CREATE_DATE: {
            [Op.between]: [
              `${create_period.start_date}`,
              `${create_period.end_date}`,
            ],
          },
        }),
      ...(banner_action && { BANNER_ACTION: banner_action }),
    };

    const countTx = await BANNER.count({ where });

    const { limit, total_page, item_from, item_to, offset } = pagination(
      countTx,
      page
    );

    let banners = await BANNER.findAll({
      where,
      limit,
      offset,
      order: [["UPDATE_DATE", "DESC"]],
    });

    const data = {
      limit_page: limit,
      total_item: countTx,
      total_page,
      current_page: page,
      item_from,
      item_to,
      items: banners,
    };

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.banner_by_section_id = async (req, res) => {
  try {
    // SECTION_ID is varchar; comparing to integer 1/2 -> Postgres 500
    // "operator does not exist: character varying = integer". Use strings.
    const count_sec_1 = await BANNER.count({ where: { SECTION_ID: '1' } });
    const count_sec_2 = await BANNER.count({ where: { SECTION_ID: '2' } });

    const data = [
      {
        section_id: 1,
        no_of_item: count_sec_1 || 0,
      },
      {
        section_id: 2,
        no_of_item: count_sec_2 || 0,
      },
    ];

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};
