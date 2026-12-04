const bcrypt = require("bcryptjs");
const {
  InternalErrorResponse,
  SuccessResponse,
  ErrorResponse,
} = require("../common/response");
const sequelize = require("../config/connect");
const { synced } = require("../config/connect");
const COUPON = require("../model/coupon");
const COUPON_CATEGORY = require("../model/coupon_category");
const COUPON_ITEM = require("../model/coupon_item");
const PROFILE = require("../model/profile");
const { generate_code, generate_qrcode } = require("../service/coupon");
var fs = require("fs");
const XLSX = require("xlsx");
const { Op } = require("sequelize");
const { pagination } = require("../service/pagination");
const { getAgeRangeDates } = require("../service/datetime");

const coupon_item_attributes = [
  "COUPON_ID",
  "COUPON_CODE",
  "PROFILE_ID",
  "COUPON_REF",
  "STATUS_USED",
  "USED_DATE",
  "REDEEM_DATE",
  "UPDATE_DATE",
];

const coupon_item_status = [
  {
    status_name: "UNREDEEMED",
    conditions: { STATUS_USED: null, PROFILE_ID: null, USED_DATE: null },
    isStatus: (STATUS_USED, PROFILE_ID, USED_DATE) =>
      !STATUS_USED && !PROFILE_ID && !USED_DATE,
  },
  {
    status_name: "REDEEMED",
    conditions: {
      STATUS_USED: null,
      PROFILE_ID: { [Op.ne]: null },
      USED_DATE: null,
    },
    isStatus: (STATUS_USED, PROFILE_ID, USED_DATE) =>
      !STATUS_USED && PROFILE_ID && !USED_DATE,
  },
  {
    status_name: "USED",
    conditions: {
      STATUS_USED: "USED",
      PROFILE_ID: { [Op.ne]: null },
      USED_DATE: { [Op.ne]: null },
    },
    isStatus: (STATUS_USED, PROFILE_ID, USED_DATE) =>
      STATUS_USED === "USED" && PROFILE_ID && USED_DATE,
  },
  {
    status_name: "EXPIRE_REDEEM",
    conditions: { STATUS_USED: "EXPIRE_REDEEM" },
    isStatus: (STATUS_USED) => STATUS_USED === "EXPIRE_REDEEM",
  },
];

module.exports.find_all = async (req, res) => {
  try {
    // optional brand filter (?brand=<id>): coupons tagged to exactly that brand.
    // NaN-guarded so a bad value is ignored (returns all), never 500s.
    const brandId = parseInt(req.query.brand, 10);
    const where =
      Number.isInteger(brandId) && brandId > 0 ? { BRAND_ID: brandId } : {};
    const coupons = await COUPON.findAll({
      where,
      include: {
        model: COUPON_ITEM,
        where: {
          PROFILE_ID: {
            [Op.ne]: null,
          },
        },
        required: false,
      },
    });

    return res.send(
      new SuccessResponse(true, "coupon find_all success", coupons)
    );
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
      return res.send(new ErrorResponse(false, 400, "invalid coupon id", null));

    let coupon = await COUPON.findByPk(id);
    if (!coupon)
      return res.send(new ErrorResponse(false, 404, "coupon not found", null));

    const coupon_count = await COUPON_ITEM.count({
      where: {
        COUPON_ID: id,
        PROFILE_ID: {
          [Op.ne]: null,
        },
      },
    });
    const coupon_data = { ...coupon.get(), COUPON_COUNT: coupon_count };
    return res.send(new SuccessResponse(true, "success", coupon_data));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.get_coupon = async (req, res) => {
  try {
    const coupons = await COUPON.findAll();

    return res.send(
      new SuccessResponse(true, "coupon get all success", coupons)
    );
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.get_category = async (req, res) => {
  try {
    const category = await COUPON_CATEGORY.findAll({});
    console.log(JSON.parse(JSON.stringify(category)));
    return res.send(new SuccessResponse(true, "success", category));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.create = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    console.log("coupon create req.user", req.user);
    console.log("coupon create req.body", req.body);
    console.log("coupon create req.files", req.files);

    const {
      coupon_code,
      coupon_name_th,
      coupon_name_en,
      coupon_category,
      coupon_type,
      coupon_start_date,
      coupon_end_date,
      coupon_description_th,
      coupon_description_en,
      coupon_use_point,
      coupon_quantity,
      coupon_effective_day_type,
      coupon_effective_day,
      coupon_redeem_limit_type,
      coupon_redeem_limit,
      coupon_expire_day_type,
      coupon_expire_date,
      coupon_expire_day,
      coupon_naming_prefix_type,
      coupon_naming_prefix,
      coupon_code_digit_type,
      coupon_code_digit,
      coupon_remark,
      coupon_generate_type,
      coupon_redeem_limit_type_per_campaign,
      coupon_redeem_limit_per_campaign,
      //add
      coupon_short_name,
      highlight,
      recommended,
      brand_id,
      coupon_effective_time_type,
      coupon_effective_time_start,
      coupon_effective_time_end,
      coupon_expire_after_redeem_type,
      coupon_expire_after_redeem_date,
      coupon_expire_after_redeem_time,
      coupon_expire_after_redeem_day,
    } = req.body;

    const path = `./files/images/`;
    let filename;
    let file_excel;
    for (const file of req.files) {
      if (file.fieldname === "coupon_image") {
        const file_buffer = Buffer.from(file.buffer);
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const original_name = Buffer.from(file.originalname);
        filename = `${uniqueSuffix}${original_name}`;
        if (file_buffer) {
          if (!fs.existsSync(path)) {
            fs.mkdirSync(path);
          }
          fs.writeFileSync(`./${path}/${filename}`, file_buffer);
        } else {
          return res.status(500).send("Internal Error");
        }
      } else if (file.fieldname === "coupon_file_excel") {
        file_excel = Buffer.from(file.buffer);
      }
    }

    let dataCreate = {
      COUPON_CODE: coupon_code,
      COUPON_NAME_TH: coupon_name_th,
      COUPON_NAME_EN: coupon_name_en,
      COUPON_CATAGORY: coupon_category,
      COUPON_TYPE: coupon_type,
      COUPON_START_DATE: coupon_start_date,
      COUPON_END_DATE: coupon_end_date,
      COUPON_DESC_TH: coupon_description_th,
      COUPON_DESC_EN: coupon_description_en,
      COUPON_IMAGE: filename,
      COUPON_USE_POINT: coupon_use_point,
      COUPON_QUANTITY: coupon_quantity ? coupon_quantity : 0,
      COUPON_EFFECTIVE_DAY_TYPE: coupon_effective_day_type,
      COUPON_EFFECTIVE_DAY: coupon_effective_day,
      COUPON_REDEEM_LIMIT_TYPE: coupon_redeem_limit_type,
      COUPON_REDEEM_LIMIT: coupon_redeem_limit ? coupon_redeem_limit : 0,
      COUPON_EXPIRE_DAY_TYPE: coupon_expire_day_type,
      COUPON_EXPIRE_DATE: coupon_expire_date ? coupon_expire_date : new Date(),
      COUPON_EXPIRE_DAY: coupon_expire_day ? coupon_expire_day : 0,
      COUPON_NAMING_PREFIX_TYPE: coupon_naming_prefix_type,
      COUPON_NAMING_PREFIX: coupon_naming_prefix,
      COUPON_CODE_DIGIT_TYPE: coupon_code_digit_type,
      COUPON_CODE_DIGIT: coupon_code_digit ? coupon_code_digit : 0,
      COUPON_REMARK: coupon_remark,
      SOURCE: 1,
      LOOP_SUN: true,
      LOOP_MON: true,
      LOOP_TUE: true,
      LOOP_WED: true,
      LOOP_THU: true,
      LOOP_FRI: true,
      LOOP_SAT: true,
      COUPON_REDEEM_LIMIT_TYPE_PER_CAMPAIGN:
        coupon_redeem_limit_type_per_campaign,
      COUPON_REDEEM_LIMIT_PER_COMPAIGN: coupon_redeem_limit_per_campaign,
      HIGHTLIGHT: highlight,
      RECOMMENDED: recommended,
      COUPON_EFFECTIVE_TIME_TYPE: coupon_effective_time_type,
      COUPON_EFFECTIVE_TIME_START: coupon_effective_time_start,
      COUPON_EFFECTIVE_TIME_END: coupon_effective_time_end,
      COUPON_EXPIRE_DATE_AFTER_REDEEM_TYPE: coupon_expire_after_redeem_type,
      COUPON_EXPIRE_DATE_AFTER_REDEEM_DATE: coupon_expire_after_redeem_date,
      COUPON_EXPIRE_DATE_AFTER_REDEEM_TIME: coupon_expire_after_redeem_time,
      COUPON_EXPIRE_DATE_AFTER_REDEEM_DAY: coupon_expire_after_redeem_day,
      BRAND_ID: brand_id ? parseInt(brand_id) : null,
      CREATE_BY: req.user,
      UPDATE_BY: req.user,
    };

    const loopDay = [
      { text: "Sunday", feild: "LOOP_SUN" },
      { text: "Monday", feild: "LOOP_MON" },
      { text: "Tuesday", feild: "LOOP_TUE" },
      { text: "Wednesday", feild: "LOOP_WED" },
      { text: "Thursday", feild: "LOOP_THU" },
      { text: "Friday", feild: "LOOP_FRI" },
      { text: "Saturday", feild: "LOOP_SAT" },
    ];

    if (coupon_effective_day_type == "custom") {
      if (coupon_effective_day.length > 0) {
        for (const day of loopDay) {
          dataCreate[day.feild] = coupon_effective_day.includes(day.text);
        }
      }
    }

    const coupon = await COUPON.create({ ...dataCreate }, { transaction: t });

    const coupon_items = [];
    if (coupon_generate_type == "1") {
      for (let index = 1; index <= coupon_quantity; index++) {
        let coupon_item = {};
        let coupon_code = await generate_code(parseInt(coupon_code_digit));

        coupon_item.COUPON_ID = coupon.COUPON_ID;
        coupon_item.COUPON_CODE =
          coupon_naming_prefix_type === "custom"
            ? `${coupon_naming_prefix}${coupon_code}`
            : coupon_code;
        coupon_item.CREATE_BY = req.user;
        coupon_item.UPDATE_BY = req.user;

        coupon_items.push(coupon_item);
      }
    } else if (coupon_generate_type == "2") {
      if (file_excel) {
        const workbook = XLSX.read(file_excel, { type: "buffer" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const datas = XLSX.utils.sheet_to_json(sheet);

        const duplicateCodes = [];

        for (const item of datas) {
          const isDuplicateCode = await COUPON_ITEM.count({
            where: { COUPON_CODE: item.COUPON_CODE },
          });
          if (isDuplicateCode > 0) {
            duplicateCodes.push(item.COUPON_CODE);
            continue;
          }

          let coupon_item = {};
          coupon_item.COUPON_ID = coupon.COUPON_ID;
          coupon_item.COUPON_CODE = item.COUPON_CODE;
          coupon_item.PROFILE_ID = item.PROFILE_ID;
          coupon_item.CREATE_BY = req.user;
          coupon_item.UPDATE_BY = req.user;
          coupon_items.push(coupon_item);
        }

        if (duplicateCodes.length > 0) {
          return res.send(
            new ErrorResponse(
              false,
              500,
              `Duplicate coupon codes found: ${duplicateCodes.join(", ")}`,
              null
            )
          );
        }
      } else {
        return res.send(
          new ErrorResponse(false, 400, `coupon_file_excel not found`, null)
        );
      }
    }
    if (coupon_items.length > 0)
      await COUPON_ITEM.bulkCreate(coupon_items, {
        transaction: t,
      });
    await t.commit();
    return res.send(new SuccessResponse(true, "coupon create success", null));
  } catch (error) {
    await t.rollback();
    console.log("coupon create error ", error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.update = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const {
      coupon_no,
      coupon_id,
      coupon_code,
      coupon_name_th,
      coupon_name_en,
      coupon_category,
      coupon_type,
      coupon_start_date,
      coupon_end_date,
      coupon_description_th,
      coupon_description_en,
      coupon_use_point,
      coupon_quantity,
      coupon_effective_day_type,
      coupon_effective_day,
      coupon_redeem_limit_type,
      coupon_redeem_limit,
      coupon_expire_day_type,
      coupon_expire_date,
      coupon_expire_day,
      coupon_naming_prefix_type,
      coupon_naming_prefix,
      coupon_code_digit_type,
      coupon_code_digit,
      coupon_status,
      coupon_remark,
      highlight,
      recommended,
      coupon_effective_time_type,
      coupon_effective_time_start,
      coupon_effective_time_end,
      coupon_expire_after_redeem_type,
      coupon_expire_after_redeem_date,
      coupon_expire_after_redeem_time,
      coupon_expire_after_redeem_day,
      coupon_redeem_limit_type_per_campaign,
      coupon_redeem_limit_per_campaign,
      //add only casa
      coupon_short_name,
      brand_id,
    } = req.body;

    const path = `./files/images/`;
    let filename;
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        if (file.fieldname === "coupon_image") {
          const file_buffer = Buffer.from(file.buffer);
          const uniqueSuffix =
            Date.now() + "-" + Math.round(Math.random() * 1e9);
          const original_name = Buffer.from(file.originalname);
          filename = `${uniqueSuffix}${original_name}`;
          if (file_buffer) {
            if (!fs.existsSync(path)) {
              fs.mkdirSync(path);
            }
            fs.writeFileSync(`./${path}/${filename}`, file_buffer);
          } else {
            return res.status(500).send("Internal Error");
          }
        }
      }
    }

    let dataUpdate = {
      COUPON_NO: coupon_no,
      COUPON_CODE: coupon_code,
      COUPON_NAME_TH: coupon_name_th,
      COUPON_NAME_EN: coupon_name_en,
      COUPON_CATAGORY: coupon_category,
      COUPON_TYPE: coupon_type,
      COUPON_START_DATE: coupon_start_date,
      COUPON_END_DATE: coupon_end_date,
      COUPON_DESC_TH: coupon_description_th,
      COUPON_DESC_EN: coupon_description_en,
      COUPON_IMAGE: filename,
      COUPON_STATUS: coupon_status,
      COUPON_USE_POINT: coupon_use_point,
      COUPON_QUANTITY: coupon_quantity,
      COUPON_EFFECTIVE_DAY_TYPE: coupon_effective_day_type,
      COUPON_EFFECTIVE_DAY:
        typeof coupon_effective_day == "string"
          ? coupon_effective_day
          : JSON.stringify(coupon_effective_day),
      COUPON_REDEEM_LIMIT_TYPE: coupon_redeem_limit_type,
      COUPON_REDEEM_LIMIT: coupon_redeem_limit,
      COUPON_EXPIRE_DAY_TYPE: coupon_expire_day_type,
      COUPON_EXPIRE_DAY: coupon_expire_day,
      COUPON_NAMING_PREFIX_TYPE: coupon_naming_prefix_type,
      COUPON_NAMING_PREFIX: coupon_naming_prefix,
      COUPON_CODE_DIGIT_TYPE: coupon_code_digit_type,
      COUPON_CODE_DIGIT: coupon_code_digit,
      COUPON_REMARK: coupon_remark,
      HIGHTLIGHT: highlight,
      RECOMMENDED: recommended,
      COUPON_EFFECTIVE_TIME_TYPE: coupon_effective_time_type,
      COUPON_EFFECTIVE_TIME_START: coupon_effective_time_start,
      COUPON_EFFECTIVE_TIME_END: coupon_effective_time_end,
      COUPON_EXPIRE_DATE_AFTER_REDEEM_TYPE: coupon_expire_after_redeem_type,
      COUPON_EXPIRE_DATE_AFTER_REDEEM_DATE: coupon_expire_after_redeem_date,
      COUPON_EXPIRE_DATE_AFTER_REDEEM_TIME: coupon_expire_after_redeem_time,
      COUPON_EXPIRE_DATE_AFTER_REDEEM_DAY: coupon_expire_after_redeem_day,
      COUPON_REDEEM_LIMIT_TYPE_PER_CAMPAIGN:
        coupon_redeem_limit_type_per_campaign,
      COUPON_REDEEM_LIMIT_PER_COMPAIGN: coupon_redeem_limit_per_campaign,
      //add only casa
      COUPON_SHORT_NAME: coupon_short_name,
      //
      UPDATE_BY: req.user,
    };

    // multi-brand: only change BRAND_ID when the client sends it (don't null it on
    // edits from the not-yet-brand-aware form). null = coupon applies to all brands.
    if (brand_id !== undefined) dataUpdate.BRAND_ID = brand_id ? parseInt(brand_id) : null;

    //check day to display coupon
    const loopDay = [
      { text: "Sunday", feild: "LOOP_SUN" },
      { text: "Monday", feild: "LOOP_MON" },
      { text: "Tuesday", feild: "LOOP_TUE" },
      { text: "Wednesday", feild: "LOOP_WED" },
      { text: "Thursday", feild: "LOOP_THU" },
      { text: "Friday", feild: "LOOP_FRI" },
      { text: "Saturday", feild: "LOOP_SAT" },
    ];

    if (coupon_effective_day_type == "custom") {
      if (coupon_effective_day.length > 0) {
        for (const day of loopDay) {
          dataUpdate[day.feild] = coupon_effective_day.includes(day.text);
        }
      }
    }

    const coupon = await COUPON.update(dataUpdate, {
      where: { COUPON_ID: coupon_id },
    });

    
    await t.commit();
    return res.send(new SuccessResponse(true, "coupon update success", coupon));
  } catch (error) {
    await t.rollback();
    console.log("coupon update error ", error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.change_status = async (req, res) => {
  try {
    console.log("coupon change_status");
    console.log("coupon change_status req.user", req.user);

    console.log("coupon change_status_coupon", req.body);
    const { coupon_id, coupon_status } = req.body;

    await COUPON.update(
      {
        COUPON_STATUS: coupon_status,
      },
      {
        where: { COUPON_ID: coupon_id },
      }
    );

    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.search_coupon = async (req, res) => {
  try {
    let page = req.body.page || 1;
    let search_fields = req.body.search_fields || [];
    let search_string = req.body.search_string;
    let period = req.body.period || null;
    let coupon_type = req.body.coupon_type;
    let coupon_status = req.body.coupon_status;

    let where = {
      ...(period?.start_date && { COUPON_START_DATE: period.start_date }),
      ...(period?.end_date && { COUPON_END_DATE: period.end_date }),
      ...(coupon_type && { COUPON_TYPE: coupon_type }),
      ...(coupon_status && { COUPON_STATUS: coupon_status }),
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

    const countTx = await COUPON.count({ where });

    const { limit, total_page, item_from, item_to, offset } = pagination(
      countTx,
      page
    );

    const coupons = await COUPON.findAll({
      where,
      limit,
      offset,
      order: [["UPDATE_DATE", "DESC"]],
    });

    const items = await Promise.all(
      coupons.map(async (coupon) => {
        const _coupon = coupon.get();
        const coupon_count = await COUPON_ITEM.count({
          where: {
            COUPON_ID: _coupon.COUPON_ID,
            PROFILE_ID: { [Op.ne]: null },
          },
        });
        return { ..._coupon, COUPON_COUNT: coupon_count };
      })
    );

    const data = {
      limit_page: limit,
      total_item: countTx,
      total_page,
      current_page: page,
      item_from,
      item_to,
      items,
    };

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.search_coupon_items = async (req, res) => {
  try {
    let page = req.body.page ? req.body.page : 1;
    const {
      coupon_id,
      redeemed_period,
      used_period,
      expired_period,
      status_used,
      search_fields,
      search_string,
    } = req.body;

    let where_coupon_item = {
      ...(coupon_id && { COUPON_ID: coupon_id }),
    };
    if (redeemed_period?.start_date && redeemed_period?.end_date) {
      where_coupon_item.UPDATE_DATE = {
        [Op.between]: [redeemed_period.start_date, redeemed_period.end_date],
      };
    } else if (used_period?.start_date && used_period?.end_date) {
      where_coupon_item.USED_DATE = {
        [Op.between]: [used_period.start_date, used_period.end_date],
      };
    } else if (expired_period?.start_date && expired_period?.end_date) {
      where_coupon_item.UPDATE_DATE = {
        [Op.between]: [expired_period.start_date, expired_period.end_date],
      };
    }

    // status conditions
    const status_conditions = coupon_item_status.find(
      (v) => status_used === v.status_name
    )?.conditions;

    where_coupon_item = {
      ...status_conditions,
      ...where_coupon_item,
    };

    let where_coupon = null;
    if (search_string && search_fields.length > 0) {
      // Add search conditions for each field in search_fields
      const searchConditions = search_fields.reduce((acc, field) => {
        if (field === "COUPON_NAME") {
          where_coupon = {
            [Op.or]: {
              COUPON_NAME_TH: { [Op.iLike]: `%${search_string}%` },
              COUPON_NAME_EN: { [Op.iLike]: `%${search_string}%` },
            },
          };
        } else if (field.endsWith("ID")) {
          const stringToInt = parseInt(search_string);
          if (Number.isInteger(stringToInt))
            acc.push({ [field]: { [Op.eq]: stringToInt } });
        } else acc.push({ [field]: { [Op.iLike]: `%${search_string}%` } });

        return acc;
      }, []);

      where_coupon_item = {
        ...where_coupon_item,
        ...(searchConditions &&
          searchConditions.length > 0 && {
            [Op.or]: [...searchConditions],
          }),
      };
    }
    const include = [
      {
        model: PROFILE,
      },
    ];

    let data = [];
    if (!!where_coupon) {
      // Query Coupon
      const coupons = await COUPON.findAll({
        where: { ...where_coupon },
        attributes: ["COUPON_ID", "COUPON_NAME_TH", "COUPON_NAME_EN"],
      });

      // Query Coupon Items
      const foreignKeys = coupons.map((item) => item.COUPON_ID);
      const where = {
        [Op.or]: [{ COUPON_ID: foreignKeys }],
        ...where_coupon_item,
      };

      const countTx = await COUPON_ITEM.count({
        where,
      });
      const { limit, total_page, item_from, item_to, offset } = pagination(
        countTx,
        page
      );
      const coupon_items = await COUPON_ITEM.findAll({
        include,
        where,
        limit,
        offset,
        order: [["UPDATE_DATE", "DESC"]],
        subQuery: false, // Ensures the join is handled correctly
      });
      // Map Coupon with Coupon Items
      const result = coupon_items.map((item) => {
        const related = coupons.find((b) => b.COUPON_ID === item.COUPON_ID);
        const status = coupon_item_status.find((v) =>
          v.isStatus(item.STATUS_USED, item.PROFILE_ID, item.USED_DATE)
        );
        return {
          ...item.toJSON(),
          CUSTOMER: item.PROFILE
            ? `${item.PROFILE?.FIRST_NAME || ""} ${
                item.PROFILE?.LAST_NAME || ""
              }`
            : "",
          COUPON: related,
          STATUS: status?.status_name,
        };
      });

      data = {
        limit_page: limit,
        total_item: countTx,
        total_page,
        current_page: page,
        item_from,
        item_to,
        items: result,
      };
    } else {
      const countTx = await COUPON_ITEM.count({ where: where_coupon_item });
      const { limit, total_page, item_from, item_to, offset } = pagination(
        countTx,
        page
      );

      const coupon_items = await COUPON_ITEM.findAll({
        include,
        where: where_coupon_item,
        limit,
        offset,
        order: [["UPDATE_DATE", "DESC"]],
        subQuery: false, // Ensures the join is handled correctly
      });

      // Query Coupon
      const foreignKeys = coupon_items.map((item) => item.COUPON_ID);
      const coupons = await COUPON.findAll({
        where: { COUPON_ID: foreignKeys },
        attributes: ["COUPON_ID", "COUPON_NAME_TH", "COUPON_NAME_EN"],
      });
      // Map Coupon Items with Coupon
      const result = coupon_items.map((item) => {
        const related = coupons.find((b) => b.COUPON_ID === item.COUPON_ID);
        const status = coupon_item_status.find((v) =>
          v.isStatus(item.STATUS_USED, item.PROFILE_ID, item.USED_DATE)
        );
        return {
          ...item.toJSON(),
          CUSTOMER: item.PROFILE
            ? `${item.PROFILE?.FIRST_NAME || ""} ${
                item.PROFILE?.LAST_NAME || ""
              }`
            : "",
          COUPON: related,
          STATUS: status?.status_name,
        };
      });

      data = {
        limit_page: limit,
        total_item: countTx,
        total_page,
        current_page: page,
        item_from,
        item_to,
        items: result,
      };
    }

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.add_coupon_items = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { coupon_id, add_coupon_quantity } = req.body;
    if (!coupon_id)
      return res.send(
        new ErrorResponse(false, 400, "coupon_id not found", null)
      );

    const file = Buffer.from(req.files[0].buffer);
    let file_excel;
    if (file) {
      file_excel = Buffer.from(file.buffer);
    } else return res.status(500).send("Internal Error");

    const workbook = XLSX.read(file_excel, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const datas = XLSX.utils.sheet_to_json(sheet);

    //check number of coupon items
    const coupon = await COUPON.findOne({
      where: { COUPON_ID: coupon_id },
      include: [{ model: COUPON_ITEM }],
    });

    if (!coupon) {
      throw new Error(`Coupon not found: id = ${coupon_id}`);
    }
    const coupon_items = coupon.COUPON_ITEMs;
    const int_coupon_quantity = parseInt(coupon.COUPON_QUANTITY);
    const int_add_coupon_quantity = add_coupon_quantity
      ? parseInt(add_coupon_quantity)
      : 0;

    const new_coupon_quantity = int_coupon_quantity + int_add_coupon_quantity;
    const newCouponItems = [];

    for (const item of datas) {
      if (item.COUPON_CODE) {
        const checkCouponCode = coupon_items.find(
          (v) => v.COUPON_CODE === item.COUPON_CODE
        );
        //Duplicate coupon code found
        if (checkCouponCode?.COUPON_ITEM_ID) {
          return res.send(
            new ErrorResponse(false, 500, "Duplicate coupon code found.", null)
          );
        }
        const value = {
          COUPON_ID: coupon_id,
          COUPON_CODE: item.COUPON_CODE,
          PROFILE_ID: item.PROFILE_ID,
          COUPON_REF: item.COUPON_REF,
          STATUS_USED: item.STATUS_USED,
          REDEEM_DATE: item.REDEEM_DATE,
          UPDATE_DATE: item.UPDATE_DATE || new Date(),
          UPDATE_BY: req.user,
        };
        newCouponItems.push({
          ...value,
          CREATE_BY: req.user,
        });
      }
    }
    //check coupon quantity
    if (new_coupon_quantity < coupon_items.length + newCouponItems.length) {
      return res.send(
        new ErrorResponse(
          false,
          500,
          "The number of Coupon Codes does not match the Coupon Quantity.",
          null
        )
      );
    }
    await COUPON_ITEM.bulkCreate(newCouponItems, {
      transaction: t,
    });
    await COUPON.update(
      { COUPON_QUANTITY: new_coupon_quantity },
      {
        where: { COUPON_ID: coupon_id },
        transaction: t,
      }
    );
    await t.commit();
    return res.send(
      new SuccessResponse(true, "coupon items create success", null)
    );
  } catch (error) {
    await t.rollback();
    console.log("coupon items create error ", error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.download_qrcode = async (req, res) => {
  try {
    const { coupon_code } = req.params;
    let qrcode_base64 = await generate_qrcode(coupon_code);
    return res.send(
      new SuccessResponse(true, "success download_qrcode", qrcode_base64)
    );
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.report_coupon = async (req, res) => {
  try {
    let search_fields = req.body.search_fields || [];
    let search_string = req.body.search_string;
    let period = req.body.period ? req.body.period : null;
    let coupon_type = req.body.coupon_type;
    let coupon_status = req.body.coupon_status;

    var includes = [
      {
        model: COUPON_ITEM,
        where: {
          PROFILE_ID: {
            [Op.ne]: null,
          },
        },
        required: false,
      },
      // {model: }
    ];

    let where = {
      ...(period.start_date && {
        COUPON_START_DATE: period.start_date,
      }),
      ...(period.end_date && {
        COUPON_END_DATE: period.end_date,
      }),
      ...(coupon_type && { COUPON_TYPE: coupon_type }),
      ...(coupon_status && { COUPON_STATUS: coupon_status }),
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

    const coupons = await COUPON.findAll({
      include: includes,
      where,
      order: [["UPDATE_DATE", "DESC"]],
    });

    const data = {
      items: coupons,
    };

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.report_coupon_items = async (req, res) => {
  try {
    const {
      coupon_id,
      redeemed_period,
      used_period,
      expired_period,
      status_used,
      search_fields,
      search_string,
    } = req.body;

    let where_coupon_item = {
      ...(coupon_id && { COUPON_ID: coupon_id }),
    };
    if (redeemed_period?.start_date && redeemed_period?.end_date) {
      where_coupon_item.UPDATE_DATE = {
        [Op.between]: [redeemed_period.start_date, redeemed_period.end_date],
      };
    } else if (used_period?.start_date && used_period?.end_date) {
      where_coupon_item.USED_DATE = {
        [Op.between]: [used_period.start_date, used_period.end_date],
      };
    } else if (expired_period?.start_date && expired_period?.end_date) {
      where_coupon_item.UPDATE_DATE = {
        [Op.between]: [expired_period.start_date, expired_period.end_date],
      };
    }
    // Add status conditions
    const status_conditions = coupon_item_status.find(
      (v) => status_used === v.status_name
    )?.conditions;

    where_coupon_item = {
      ...status_conditions,
      ...where_coupon_item,
    };

    let where_coupon = null;
    if (search_string && search_fields.length > 0) {
      // Add search conditions for each field in search_fields
      const searchConditions = search_fields.reduce((acc, field) => {
        if (field === "COUPON_NAME") {
          where_coupon = {
            [Op.or]: {
              COUPON_NAME_TH: { [Op.iLike]: `%${search_string}%` },
              COUPON_NAME_EN: { [Op.iLike]: `%${search_string}%` },
            },
          };
        } else if (field.endsWith("ID")) {
          const stringToInt = parseInt(search_string);
          if (Number.isInteger(stringToInt))
            acc.push({ [field]: { [Op.eq]: stringToInt } });
        } else acc.push({ [field]: { [Op.iLike]: `%${search_string}%` } });

        return acc;
      }, []);

      where_coupon_item = {
        ...where_coupon_item,
        ...(searchConditions &&
          searchConditions.length > 0 && {
            [Op.or]: [...searchConditions],
          }),
      };
    }

    const include = [
      {
        model: PROFILE,
      },
    ];

    let data = [];
    if (!!where_coupon) {
      // Query Coupon
      const coupons = await COUPON.findAll({
        where: { ...where_coupon },
        attributes: ["COUPON_ID", "COUPON_NAME_TH", "COUPON_NAME_EN"],
      });

      // Query Coupon Items
      const foreignKeys = coupons.map((item) => item.COUPON_ID);
      const where = {
        [Op.or]: [{ COUPON_ID: foreignKeys }],
        ...where_coupon_item,
      };
      const coupon_items = await COUPON_ITEM.findAll({
        include,
        where,
        attributes: coupon_item_attributes,
        order: [["UPDATE_DATE", "DESC"]],
        subQuery: false, // Ensures the join is handled correctly
      });
      // Map Coupon with Coupon Items
      const result = coupon_items.map((item) => {
        const related = coupons.find((b) => b.COUPON_ID === item.COUPON_ID);
        return {
          ...item.toJSON(),
          CUSTOMER: item.PROFILE
            ? `${item.PROFILE?.FIRST_NAME || ""} ${
                item.PROFILE?.LAST_NAME || ""
              }`
            : "",
          COUPON_NAME: related?.COUPON_NAME_TH || null,
        };
      });

      data = {
        items: result,
      };
    } else {
      const coupon_items = await COUPON_ITEM.findAll({
        include,
        where: where_coupon_item,
        attributes: coupon_item_attributes,
        order: [["UPDATE_DATE", "DESC"]],
        subQuery: false, // Ensures the join is handled correctly
      });

      // Query Coupon
      const foreignKeys = coupon_items.map((item) => item.COUPON_ID);
      const coupons = await COUPON.findAll({
        where: { COUPON_ID: foreignKeys },
        attributes: ["COUPON_ID", "COUPON_NAME_TH", "COUPON_NAME_EN"],
      });

      // Map Coupon Items with Coupon
      const result = coupon_items.map((item) => {
        const related = coupons.find((b) => b.COUPON_ID === item.COUPON_ID);
        return {
          ...item.toJSON(),
          COUPON_NAME: related?.COUPON_NAME_TH || null,
        };
      });

      data = {
        items: result,
      };
    }

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.template_coupon_items = async (req, res) => {
  try {
    const workbook = XLSX.utils.book_new();

    // Create data for the worksheet
    const data = [coupon_item_attributes];

    // Convert data to a worksheet
    const worksheet = XLSX.utils.aoa_to_sheet(data);

    // Append the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // Convert the workbook to a Base64 string
    const base64Excel = XLSX.write(workbook, {
      type: "base64",
      bookType: "xlsx",
    });

    return res.send(new SuccessResponse(true, "success", base64Excel));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.upload_coupon_items = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { coupon_id } = req.params;
    if (!coupon_id || !/^\d+$/.test(String(coupon_id))) {
      await t.rollback();
      return res.send(
        new ErrorResponse(false, 400, "invalid coupon_id", null)
      );
    }

    const file = Buffer.from(req.files[0].buffer);
    let file_excel;
    if (file) {
      file_excel = Buffer.from(file.buffer);
    } else return res.status(500).send("Internal Error");

    const workbook = XLSX.read(file_excel, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const datas = XLSX.utils.sheet_to_json(sheet);

    //check number of coupon items
    const coupon = await COUPON.findOne({
      where: { COUPON_ID: coupon_id },
      include: [{ model: COUPON_ITEM }],
    });

    if (!coupon) {
      throw new Error(`Coupon not found: id = ${coupon_id}`);
    }
    const coupon_items = coupon.COUPON_ITEMs;
    const existingCouponItemsCount = coupon_items.length;
    const maxCouponItems = coupon.COUPON_QUANTITY;
    // Check if the number of coupon items is less than the maximum allowed

    const newCouponItems = [];

    let index = 0;
    for (const item of datas) {
      if (!item.COUPON_CODE || index >= maxCouponItems) {
        break;
      }
      index++;
      const checkCouponCode = coupon_items.find(
        (v) => v.COUPON_CODE === item.COUPON_CODE
      );
      const value = {
        COUPON_ID: coupon_id,
        COUPON_CODE: item.COUPON_CODE,
        PROFILE_ID: item.PROFILE_ID,
        COUPON_REF: item.COUPON_REF,
        STATUS_USED: item.STATUS_USED,
        REDEEM_DATE: item.REDEEM_DATE,
        UPDATE_DATE: item.UPDATE_DATE || new Date(),
        UPDATE_BY: req.user,
      };
      if (checkCouponCode?.COUPON_ITEM_ID) {
        await COUPON_ITEM.update(value, {
          where: { COUPON_ITEM_ID: checkCouponCode.COUPON_ITEM_ID },
          transaction: t,
        });
      } else {
        newCouponItems.push({
          ...value,
          CREATE_BY: req.user,
        });
      }
    }

    if (maxCouponItems - existingCouponItemsCount >= newCouponItems.length) {
      await COUPON_ITEM.bulkCreate(newCouponItems, {
        transaction: t,
      });
    } else {
      return res.send(
        new ErrorResponse(
          false,
          500,
          "Coupon Code ใหม่ไม่ถูกสร้างเนื่องจาก มีจำนวนเกิน Coupon quantity",
          null
        )
      );
    }

    await t.commit();
    return res.send(
      new SuccessResponse(true, "coupon items create success", null)
    );
  } catch (error) {
    await t.rollback();
    console.log("coupon items create error ", error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

// dashboard coupon items
module.exports.search_dashboard_gender = async (req, res) => {
  try {
    const { redeemed_period, status, coupon_id } = req.body;

    const genders = ["Male", "Female"];
    let items = [];
    let total_item = 0;
    for (const gender of genders) {
      const count = await COUPON_ITEM.count({
        where: {
          PROFILE_ID: {
            [Op.ne]: null,
          },
          "$PROFILE.GENDER$": gender,
          ...(redeemed_period &&
            redeemed_period.start_date &&
            redeemed_period.end_date && {
              REDEEM_DATE: {
                [Op.between]: [
                  `${redeemed_period.start_date}`,
                  `${redeemed_period.end_date}`,
                ],
              },
            }),
          ...(status && { STATUS: status }),
          ...(coupon_id && { COUPON_ID: coupon_id }),
        },
        include: {
          model: PROFILE,
        },
        subQuery: false, // Ensures the join is handled correctly
      });
      items.push({ label: gender, value: count });
      total_item += count;
    }
    const data = {
      total_item,
      items,
    };
    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.search_dashboard_age_range = async (req, res) => {
  try {
    const { redeemed_period, status, coupon_id } = req.body;
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    let total_item = 0;
    const ageRanges = [
      { min: 80, max: 89 },
      { min: 70, max: 79 },
      { min: 60, max: 69 },
      { min: 50, max: 59 },
      { min: 40, max: 49 },
      { min: 30, max: 39 },
      { min: 20, max: 29 },
      { min: 10, max: 19 },
    ];
    const items = await Promise.all(
      ageRanges.map(async (range) => {
        const { start, end } = getAgeRangeDates(range);
        const count = await COUPON_ITEM.count({
          where: {
            PROFILE_ID: {
              [Op.ne]: null,
            },
            "$PROFILE.BIRTHDATE$": { [Op.between]: [start, end] },
            ...(redeemed_period &&
              redeemed_period.start_date &&
              redeemed_period.end_date && {
                REDEEM_DATE: {
                  [Op.between]: [
                    `${redeemed_period.start_date}`,
                    `${redeemed_period.end_date}`,
                  ],
                },
              }),
            ...(status && { STATUS: status }),
            ...(coupon_id && { COUPON_ID: coupon_id }),
          },
          include: {
            model: PROFILE,
          },
          subQuery: false, // Ensures the join is handled correctly
        });
        total_item += count;
        return { label: `${range.min}-${range.max}`, value: count };
      })
    );

    const data = {
      total_item,
      items,
    };

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.search_dashboard_branch = async (req, res) => {
  try {
    const { redeemed_period, status, coupon_id } = req.body;
    const tempData = {};
    let total_item = 0;
    const coupons = await COUPON.findAll({
      where: { ...(coupon_id && { COUPON_ID: coupon_id }) },
    });

    await Promise.all(
      coupons.map(async (coupon) => {
        const { COUPON_ID, COUPON_NAME_TH } = coupon.get();
        await COUPON_ITEM.findAll({
          attributes: [
            [sequelize.fn("DATE", sequelize.col("REDEEM_DATE")), "REDEEM_DATE"],
            [sequelize.fn("COUNT", sequelize.col("COUPON_ITEM_ID")), "count"],
          ],
          where: {
            COUPON_ID,
            PROFILE_ID: {
              [Op.ne]: null,
            },
            ...(redeemed_period &&
              redeemed_period.start_date &&
              redeemed_period.end_date && {
                REDEEM_DATE: {
                  [Op.between]: [
                    `${redeemed_period.start_date}`,
                    `${redeemed_period.end_date}`,
                  ],
                },
              }),
            ...(status && { STATUS: status }),
          },
          subQuery: false, // Ensures the join is handled correctly
          group: [sequelize.fn("DATE", sequelize.col("REDEEM_DATE"))],
        }).then((coupon_items) => {
          for (const coupon_item of coupon_items) {
            const date = coupon_item.dataValues.REDEEM_DATE;
            const count =
              typeof coupon_item.dataValues.count === "string"
                ? parseInt(coupon_item.dataValues.count)
                : coupon_item.dataValues.count;

            if (!tempData[date]) {
              tempData[date] = [];
            }

            tempData[date].push({
              label: COUPON_NAME_TH,
              value: count,
            });
            total_item += count;
          }
        });
      })
    );

    let items = [];
    for (const [date, coupons] of Object.entries(tempData)) {
      items.push({
        label: date,
        value: coupons,
      });
    }
    items.sort((a, b) => new Date(a.label) - new Date(b.label));
    const data = {
      total_item,
      items,
    };
    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.add_coupon_code = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { coupon_id } = req.params;
    if (!coupon_id || !/^\d+$/.test(String(coupon_id))) {
      await t.rollback();
      return res.send(
        new ErrorResponse(false, 400, "invalid coupon_id", null)
      );
    }

    const file = Buffer.from(req.files[0].buffer);
    let file_excel;
    if (file) {
      file_excel = Buffer.from(file.buffer);
    } else return res.status(500).send("Internal Error");

    const workbook = XLSX.read(file_excel, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const datas = XLSX.utils.sheet_to_json(sheet);

    //check number of coupon items
    const coupon = await COUPON.findOne({
      where: { COUPON_ID: coupon_id },
    });

    if (!coupon) {
      throw new Error(`Coupon not found: id = ${coupon_id}`);
    }

    coupon.COUPON_QUANTITY = String(
      parseInt(coupon.COUPON_QUANTITY) + datas.length
    );
    coupon.save({ transaction: t });

    const newCouponItems = [];

    for (const item of datas) {
      const value = {
        COUPON_ID: coupon_id,
        COUPON_CODE: item.COUPON_CODE,
        PROFILE_ID: item.PROFILE_ID,
        COUPON_REF: item.COUPON_REF,
        STATUS_USED: item.STATUS_USED,
        REDEEM_DATE: item.REDEEM_DATE,
        UPDATE_DATE: item.UPDATE_DATE || new Date(),
        CREATE_BY: req.user,
        UPDATE_BY: req.user,
      };

      newCouponItems.push(value);
    }

    await COUPON_ITEM.bulkCreate(newCouponItems, {
      transaction: t,
    });

    await t.commit();
    return res.send(
      new SuccessResponse(true, "coupon items create success", null)
    );
  } catch (error) {
    await t.rollback();
    console.log("coupon items create error ", error);
    return res.send(new InternalErrorResponse(false, error));
  }
};
