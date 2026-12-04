const {
  InternalErrorResponse,
  SuccessResponse,
  ErrorResponse,
} = require("../common/response");
var fs = require("fs");
const CARD = require("../model/card");
const CARD_ITEM = require("../model/card_item");
const XLSX = require("xlsx");
const sequelize = require("../config/connect");
const PROFILE = require("../model/profile");
const { Op, Sequelize } = require("sequelize");
const { pagination } = require("../service/pagination");

module.exports.find_all = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    console.log("card find_all", req.query);
    let limit = req.query.limit;

    let cards = await CARD.findAll({});
    console.log("card find_all", JSON.parse(JSON.stringify(cards)));

    return res.send(new SuccessResponse(true, "success", cards));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.find_one = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0)
      return res.send(new ErrorResponse(false, 400, "invalid id", null));

    let card = await CARD.findOne({ where: { CARD_ID: id } });

    return res.send(new SuccessResponse(true, "success", card));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.create = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    console.log("card create req.user", req.user);
    console.log("card create req.body", req.body);
    console.log("card create req.files", req.files);

    const {
      card_name_th,
      card_name_en,
      card_description_th,
      card_description_en,
      card_expire_date,
    } = req.body;

    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const file_card_front_image = Buffer.from(req.files[0].buffer);
    const original_name_card_front = Buffer.from(req.files[0].originalname);
    const filename_card_front = `${uniqueSuffix}${original_name_card_front}`;

    const file_card_back_image = Buffer.from(req.files[1].buffer);
    const original_name_card_back = Buffer.from(req.files[1].originalname);
    const filename_card_back = `${uniqueSuffix}${original_name_card_back}`;

    let file_excel;

    if (req.files[2]) {
      file_excel = Buffer.from(req.files[2].buffer);
    }

    const path = `./files/vip/`;

    if (file_card_front_image) {
      if (!fs.existsSync(path)) {
        fs.mkdirSync(path);
      }
      fs.writeFileSync(
        `./${path}/${filename_card_front}`,
        file_card_front_image
      );
    } else {
      return res.status(500).send("Internal Error");
    }

    if (file_card_back_image) {
      if (!fs.existsSync(path)) {
        fs.mkdirSync(path);
      }
      fs.writeFileSync(`./${path}/${filename_card_back}`, file_card_back_image);
    } else {
      return res.status(500).send("Internal Error");
    }

    const card = await CARD.create(
      {
        CARD_NAME_TH: card_name_th,
        CARD_NAME_EN: card_name_en,
        CARD_DESC_TH: card_description_th,
        CARD_DESC_EN: card_description_en,
        CARD_FRONT_IMAGE: filename_card_front,
        CARD_BACK_IMAGE: filename_card_back,
        CARD_EXPIRE_DATE: card_expire_date,
        CREATE_BY: req.user,
        UPDATE_BY: req.user,
      },
      { transaction: t }
    );

    // Excel member list is optional: only parse + create card items when a file was uploaded.
    if (file_excel) {
      const card_items = [];
      const workbook = XLSX.read(file_excel, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const datas = XLSX.utils.sheet_to_json(sheet);

      for (const item of datas) {
        let profile_id;

        if (item.MOBILE) {
          profile_id = await PROFILE.findOne({
            attributes: ["PROFILE_ID"],
            where: { MOBILE_NO: item.MOBILE },
          });
        }

        let card_item = {};
        card_item.CARD_ID = card.CARD_ID;
        card_item.PROFILE_ID = profile_id ? profile_id?.PROFILE_ID : null;
        card_item.CARD_CODE = item.CARD_CODE;
        card_item.COMPANY_CODE = item.COMPANY_CODE;
        card_item.CUSTOMER_NAME = item.CUSTOMER_NAME;
        card_item.MOBILE = item.MOBILE ? item.MOBILE : "";
        card_item.CREATE_BY = req.user;
        card_item.UPDATE_BY = req.user;
        card_items.push(card_item);
      }

      await CARD_ITEM.bulkCreate(card_items, {
        transaction: t,
      });
    }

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
      card_id,
      card_name_th,
      card_name_en,
      card_status,
      card_description_th,
      card_description_en,
      card_expire_date,
      card_front_image,
      card_back_image,
    } = req.body;

    let file_excel;
    let file_card_front_image;
    let file_card_back_image;
    let filename_card_front = card_front_image;
    let filename_card_back = card_back_image;

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        if (file.fieldname === "card_front_image") {
          file_card_front_image = Buffer.from(file.buffer);
          const original_name_card_front = Buffer.from(file.originalname);
          filename_card_front = `${uniqueSuffix}${original_name_card_front}`;
        } else if (file.fieldname === "card_back_image") {
          file_card_back_image = Buffer.from(file.buffer);
          const original_name_card_back = Buffer.from(file.originalname);
          filename_card_back = `${uniqueSuffix}${original_name_card_back}`;
        } else if (file.fieldname === "card_code_source") {
          file_excel = Buffer.from(file.buffer);
        }
      }
    }

    const path = `./files/vip/`;

    if (file_card_front_image) {
      if (!fs.existsSync(path)) {
        fs.mkdirSync(path);
      }
      fs.writeFileSync(
        `./${path}/${filename_card_front}`,
        file_card_front_image
      );
    }

    if (file_card_back_image) {
      if (!fs.existsSync(path)) {
        fs.mkdirSync(path);
      }
      fs.writeFileSync(`./${path}/${filename_card_back}`, file_card_back_image);
    }

    const card = await CARD.update(
      {
        CARD_NAME_TH: card_name_th,
        CARD_NAME_EN: card_name_en,
        CARD_DESC_TH: card_description_th,
        CARD_DESC_EN: card_description_en,
        CARD_FRONT_IMAGE: filename_card_front,
        CARD_BACK_IMAGE: filename_card_back,
        CARD_EXPIRE_DATE: card_expire_date,
        CARD_STATUS: card_status,
        CREATE_BY: req.user,
        UPDATE_BY: req.user,
      },
      { where: { CARD_ID: card_id } }
    );

    if (file_excel) {
      const card_items = [];
      const workbook = XLSX.read(file_excel, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const datas = XLSX.utils.sheet_to_json(sheet);

      for (const item of datas) {
        let profile_id;

        if (item.MOBILE) {
          profile_id = await PROFILE.findOne({
            attributes: ["PROFILE_ID"],
            where: { MOBILE_NO: item.MOBILE },
          });
        }

        let card_item = {};
        card_item.CARD_ID = card.CARD_ID;
        card_item.PROFILE_ID = profile_id ? profile_id?.PROFILE_ID : null;
        card_item.CARD_CODE = item.CARD;
        card_item.COMPANY_CODE = item.COMPANY_CODE;
        card_item.CUSTOMER_NAME = item.CUSTOMER_NAME;
        card_item.MOBILE = item.MOBILE ? item.MOBILE : "";
        card_item.CREATE_BY = req.user;
        card_item.UPDATE_BY = req.user;
        card_items.push(card_item);
      }

      await CARD_ITEM.bulkCreate(card_items, {
        transaction: t,
      });
    }

    await t.commit();
    return res.send(new SuccessResponse(true, "coupon create success", null));
  } catch (error) {
    await t.rollback();
    console.log("coupon create error ", error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.search_card = async (req, res) => {
  try {
    let page = req.body.page || 1;
    let search_fields = req.body.search_fields || [];
    let search_string = req.body.search_string;
    let card_expire_date = req.body.card_expire_date
      ? req.body.card_expire_date
      : "";
    let card_status = req.body.card_status;

    let where = {
      ...(card_expire_date && {
        CARD_EXPIRE_DATE: card_expire_date,
      }),
      ...(typeof card_status == "boolean" && { CARD_STATUS: card_status }),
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

    const countTx = await CARD.count({ where });

    const { limit, total_page, item_from, item_to, offset } = pagination(
      countTx,
      page
    );

    const cards = await CARD.findAll({
      where,
      limit,
      offset,
      order: [["CARD_ID", "DESC"]],
    });

    const items = await Promise.all(
      cards.map(async (card) => {
        const _card = card.get();
        const [countTotal, countOnBoarding] = await Promise.all([
          CARD_ITEM.count({ where: { CARD_ID: _card.CARD_ID } }),
          CARD_ITEM.count({ where: { CARD_ID: _card.CARD_ID, STATUS: true } }),
        ]);
        return {
          ..._card,
          TOTAL: countTotal || 0,
          ON_BOARDING: countOnBoarding || 0,
        };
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
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.delete_card = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0)
      return res.send(new ErrorResponse(false, 400, "invalid id", null));

    const card = await CARD.findOne({ where: { CARD_ID: id } });
    if (!card)
      return res.send(new ErrorResponse(false, 404, "card not found", null));

    // hard delete: remove the card and every card item (members) under it
    await CARD_ITEM.destroy({ where: { CARD_ID: id }, transaction: t });
    await CARD.destroy({ where: { CARD_ID: id }, transaction: t });

    await t.commit();
    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    await t.rollback();
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.create_card_item = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    console.log("card create req.user", req.user);
    console.log("card create req.body", req.body);
    console.log("card create req.files", req.files);

    const { card_id, card_code, mobile } = req.body;

    if (!card_id)
      return res.send(new ErrorResponse(false, 400, "card_id not found", null));
    if (!card_code)
      return res.send(
        new ErrorResponse(false, 400, "card_code not found", null)
      );
    if (!mobile)
      return res.send(new ErrorResponse(false, 400, "mobile not found", null));

    const existingItem = await CARD_ITEM.findOne({
      where: {
        CARD_ID: card_id,
        [Op.or]: [{ CARD_CODE: card_code }, { MOBILE: mobile }],
      },
    });

    //Check Unique CARD_CODE or MOBILE
    if (existingItem) {
      const conflicts = [];
      if (existingItem.CARD_CODE === card_code)
        conflicts.push(`CARD_CODE '${card_code}'`);
      if (existingItem.MOBILE === mobile) conflicts.push(`MOBILE '${mobile}'`);
      return res.send(
        new ErrorResponse(
          false,
          400,
          `Duplicate ${conflicts.join(", ")} found in the request.`,
          null
        )
      );
    }

    const profile = await PROFILE.findOne({
      attributes: ["PROFILE_ID", "FIRST_NAME", "LAST_NAME"],
      where: { MOBILE_NO: mobile },
    });

    if (profile) {
      const customer_name = `${profile?.FIRST_NAME} ${profile?.LAST_NAME}`;
      const profile_id = profile?.PROFILE_ID ? profile.PROFILE_ID : "";

      const card_item = await CARD_ITEM.create(
        {
          CARD_ID: card_id,
          CARD_CODE: card_code,
          MOBILE: mobile,
          CUSTOMER_NAME: customer_name,
          PROFILE_ID: profile_id,
          CREATE_BY: req.user,
          UPDATE_BY: req.user,
        },
        { transaction: t }
      );

      await t.commit();
      return res.send(
        new SuccessResponse(true, "coupon create success", card_item)
      );
    } else {
      return res.send(
        new ErrorResponse(false, 404, "customer not found", null)
      );
    }
  } catch (error) {
    await t.rollback();
    console.log("coupon create error ", error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.search_card_item = async (req, res) => {
  try {
    let page = req.body.page || 1;
    let search_fields = req.body.search_fields || [];
    let search_string = req.body.search_string;
    let status = req.body.status;
    let card_id = req.body.card_id;

    let where = {
      ...(card_id && { CARD_ID: card_id }),
      ...(typeof status == "boolean" && { STATUS: status }),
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
    const countTx = await CARD_ITEM.count({ where });

    const { limit, total_page, item_from, item_to, offset } = pagination(
      countTx,
      page
    );

    const cards = await CARD_ITEM.findAll({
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
      items: cards,
    };

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.card_item_change_status = async (req, res) => {
  try {
    console.log("blog change_status");
    console.log("blog change_status req.user", req.user);

    console.log("blog change_status_blog", req.body);
    const { card_item_id, status } = req.body;
    console.log("blog change_status_blog");

    await CARD_ITEM.update(
      {
        STATUS: !!status,
      },
      {
        where: { CARD_ITEM_ID: card_item_id },
      }
    );

    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.report_card_item = async (req, res) => {
  try {
    let search_fields = req.body.search_fields || [];
    let search_string = req.body.search_string;
    let status = req.body.status;
    let card_id = req.body.card_id;

    let where = {
      ...(card_id && { CARD_ID: card_id }),
      ...(typeof status == "boolean" && { STATUS: status }),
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

    const cards = await CARD_ITEM.findAll({
      where,
      order: [["UPDATE_DATE", "DESC"]],
    });

    const data = {
      items: cards,
    };

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.template_card_items = async (req, res) => {
  try {
    const workbook = XLSX.utils.book_new();

    // Create data for the worksheet
    const data = [
      ["CARD_ID", "CARD_CODE", "MOBILE", "CUSTOMER_NAME", "COMPANY_CODE"], // Header row
    ];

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
