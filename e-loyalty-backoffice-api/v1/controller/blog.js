const bcrypt = require("bcryptjs");
const {
  InternalErrorResponse,
  SuccessResponse,
  ErrorResponse,
} = require("../common/response");
const sequelize = require("../config/connect");
const { synced } = require("../config/connect");
const ADMIN = require("../model/admin");
const COUPON = require("../model/coupon");
const COUPON_CATEGORY = require("../model/coupon_category");
const COUPON_ITEM = require("../model/coupon_item");
const PROFILE = require("../model/profile");
const SECTION = require("../model/section");
const { generate_code } = require("../service/coupon");
var fs = require("fs");
const XLSX = require("xlsx");
const { Op } = require("sequelize");
const BLOG = require("../model/blog");
const { pagination } = require("../service/pagination");

module.exports.find_all = async (req, res) => {
  try {
    const blogs = await BLOG.findAll({});

    return res.send(new SuccessResponse(true, "blogs find_all success", blogs));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.find_one = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0)
      return res.send(new ErrorResponse(false, 400, "invalid id", null));
    console.log("blog", id);

    let blog = await BLOG.findOne({ where: { BLOG_ID: id } });
    console.log("blog", blog);

    return res.send(new SuccessResponse(true, "success", blog));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.create = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    console.log("blog create req.user", req.user);
    console.log("blog create req.body", req.body);
    console.log("blog create req.files", req.files);

    const {
      blog_name_th,
      blog_name_en,
      period_from,
      period_to,
      blog_description_th,
      blog_description_en,
    } = req.body;

    const file = Buffer.from(req.files[0].buffer);
    const original_name = Buffer.from(req.files[0].originalname);
    console.log(file);
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const filename = `${uniqueSuffix}${original_name}`;

    const path = `./files/blogs`;

    if (file) {
      if (!fs.existsSync(path)) {
        fs.mkdirSync(path);
      }
      fs.writeFileSync(`${path}/${filename}`, file);
    } else {
      return res.send(new InternalErrorResponse(false, error));
    }

    const blog = await BLOG.create(
      {
        BLOG_NAME_TH: blog_name_th,
        BLOG_NAME_EN: blog_name_en,
        PERIOD_FROM: period_from,
        PERIOD_TO: period_to,
        BLOG_DESC_TH: blog_description_th,
        BLOG_DESC_EN: blog_description_en,
        BLOG_IMAGE: filename,
      },
      { transaction: t }
    );

    await t.commit();
    return res.send(new SuccessResponse(true, "blog create success", blog));
  } catch (error) {
    await t.rollback();
    console.log("blog create error ", error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.update = async (req, res) => {
  try {
    const {
      blog_id,
      blog_name_th,
      blog_name_en,
      period_from,
      period_to,
      blog_description_th,
      blog_description_en,
    } = req.body;

    const path = `./files/blogs`;
    let filename;
    if (req.files[0]) {
      const file = Buffer.from(req.files[0].buffer);
      const original_name = Buffer.from(req.files[0].originalname);
      console.log(file);
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      filename = `${uniqueSuffix}${original_name}`;
      if (file) {
        if (!fs.existsSync(path)) {
          fs.mkdirSync(path);
        }
        fs.writeFileSync(`${path}/${filename}`, file);
      } else {
        return res.send(new InternalErrorResponse(false, error));
      }
    }

    let object_update = {
      BLOG_NAME_TH: blog_name_th,
      BLOG_NAME_EN: blog_name_en,
      PERIOD_FROM: period_from,
      PERIOD_TO: period_to,
      BLOG_DESC_TH: blog_description_th,
      BLOG_DESC_EN: blog_description_en,
    };

    if (filename) object_update = { ...object_update, BLOG_IMAGE: filename };

    await BLOG.update(object_update, { where: { BLOG_ID: blog_id } });

    return res.send(new SuccessResponse(true, "blog update success", null));
  } catch (error) {
    console.log("blog create error ", error);
    return res.send(new InternalErrorResponse(false, error));
  }
};
module.exports.change_status = async (req, res) => {
  try {
    console.log("blog change_status");
    console.log("blog change_status req.user", req.user);

    console.log("blog change_status_blog", req.body);
    const { blog_id, status } = req.body;
    console.log("blog change_status_blog");

    await BLOG.update(
      {
        STATUS: status,
      },
      {
        where: { BLOG_ID: blog_id },
      }
    );

    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};
module.exports.search_blog = async (req, res) => {
  try {
    let page = req.body.page || 1;
    let search_fields = req.body.search_fields || [];
    let search_string = req.body.search_string;
    let period = req.body.period ? req.body.period : null;
    let status = req.body.status;

    let where = {
      ...(period?.start_date && {
        PERIOD_FROM: {
          [Op.gte]: `${period.start_date}`,
        },
      }),
      ...(period?.end_date && {
        PERIOD_TO: {
          [Op.lte]: `${period.end_date}`,
        },
      }),
      ...(status && { STATUS: status }),
    };

    if (search_string && search_fields.length > 0) {
      // Add search conditions for each field in search_fields
      const searchConditions = search_fields.map((field) => {
        if (field.endsWith("ID")) {
          const stringToInt = parseInt(search_string);
          if (Number.isInteger(stringToInt))
            return { [field]: { [Op.eq]: stringToInt } };
          return;
        }

        return {
          [field]: { [Op.iLike]: `%${search_string}%` },
        };
      });

      where = { ...where, ...{ [Op.or]: searchConditions } };
    }

    const countTx = await BLOG.count({ where });

    const { limit, total_page, item_from, item_to, offset } = pagination(
      countTx,
      page
    );

    const blogs = await BLOG.findAll({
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
      items: blogs,
    };

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};
