const bcrypt = require("bcryptjs");
const {
  InternalErrorResponse,
  SuccessResponse,
  ErrorResponse,
} = require("../common/response");
const { synced } = require("../config/connect");
const { pagination } = require("../service/pagination");
const ADMIN = require("../model/admin");
const { Op } = require("sequelize");

// synced
//   .then(() => Company.bulkCreate([
//     { company_id: 1, company_code: 'JVC', company_name: 'บริษัท เจเวนเจอร์ส จํากัด', active: true },
//     { company_id: 2, company_code: 'BAY', company_name: 'ธนาคารกรุงศรีอยุธยา จำกัด (มหาชน)', active: true }
//   ]))
//   .then(() => console.log('Created first company'))
//   .catch((error) => console.log('Already created first company'))

// synced
//   .then(() => Role.create({ role_id: 1, role_name: 'Super Admin', role_tatus: true, company_id: 1 }))
//   .then(() => console.log('Created first role'))
//   .catch((error) => console.log('Already created first role'))

// synced
// 	.then(async () => await Menu.bulkCreate([
// 		{ menu_id: 1, menu_name: 'Dashboard', action_view: true, action_create: false, action_update: false, action_delete: false },
// 		{ menu_id: 2, menu_name: 'จัดการผู้ใช้งาน', action_view: true, action_create: true, action_update: false, action_delete: false },
// 		{ menu_id: 3, menu_name: 'จัดการสิทธิ์การใช้งาน', action_view: true, action_create: true, action_update: false, action_delete: false },
// 		{ menu_id: 4, menu_name: 'ประวัติการใช้งาน', action_view: true, action_create: false, action_update: false, action_delete: false },
// 		{ menu_id: 5, menu_name: 'ตั้งค่าระบบ', action_view: true, action_create: false, action_update: false, action_delete: false },
// 	]))
//   .then(() => console.log('Created first menu'))
//   .catch((error) => console.log('Already created first menu'))

synced
  .then(() =>
    ADMIN.create({
      USERNAME: "admin",
      PASSWORD: bcrypt.hashSync("55667788", 10),
      FIRST_NAME: "admin",
      LAST_NAME: "Admin",
      EMAIL: "admin@mail.com",
      MOBILE_NO: "0910714506",
      ROLE: "ADMIN",
      COMPANY_ID: 1,
    })
  )
  .then(() => console.log("Created first admin"))
  .catch((error) => console.log("Already created first admin "));

module.exports.find_all = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    let admin = await ADMIN.findAll({});

    return res.send(new SuccessResponse(true, "success", admin));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.find_one = async (req, res) => {
  try {
    console.log("find_one");
    console.log("find_one req.admin", req.admin);
    console.log("find_one req.admin", req.admin);
    // let { id } = req.params

    // if (id === 'self') id = req.admin
    // else id = +id

    // let admin = await Admins.findByPk(id, {})
    // console.log(JSON.parse(JSON.stringify(admin)));
    // if (!admin) return res.send(new ErrorResponse(false, 404, 'not found', null))

    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.get_profile = async (req, res) => {
  try {
    console.log("find_one");
    console.log("find_one req.admin", req.user);
    const id = req.user;

    // if (id === 'self') id = req.admin
    // else id = +id

    let profile = await ADMIN.findByPk(id, {});
    // console.log(JSON.parse(JSON.stringify(admin)));
    // if (!admin) return res.send(new ErrorResponse(false, 404, 'not found', null))

    return res.send(new SuccessResponse(true, "success", profile));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.create = async (req, res) => {
  try {
    console.log("create");
    console.log("create req.admin", req.user);
    const id = req.user;

    const {
      username,
      password,
      first_name,
      last_name,
      email,
      mobile_no,
      role,
      active,
    } = req.body;

    // if (id === 'self') id = req.admin
    // else id = +id

    await ADMIN.create({
      USERNAME: username,
      PASSWORD: password,
      FIRST_NANE: first_name,
      LAST_NAME: last_name,
      EMAIL: email,
      MOBILE_NO: mobile_no,
      ROLE: role,
      ACTIVE: active,
      CREATED_BY: req.user,
      UPDATED_BY: req.user,
      COMPANY_ID: 1,
    });
    // console.log(JSON.parse(JSON.stringify(admin)));
    // if (!admin) return res.send(new ErrorResponse(false, 404, 'not found', null))

    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};
module.exports.update = async (req, res) => {
  try {
    console.log("update");
    console.log("update req.admin", req.user);

    const {
      user_id,
      username,
      password,
      first_name,
      last_name,
      email,
      role,
      mobile_no,
      active,
    } = req.body;

    if (!user_id)
      return res.send(new ErrorResponse(false, 404, "user_id not found", null));
    // if (id === 'self') id = req.admin
    // else id = +id

    await ADMIN.update(
      {
        USERNAME: username,
        PASSWORD: password,
        FIRST_NANE: first_name,
        LAST_NAME: last_name,
        EMAIL: email,
        MOBILE_NO: mobile_no,
        ROLE: role,
        ACTIVE: active,
        UPDATED_BY: req.user,
        COMPANY_ID: 1,
      },
      { where: { USER_ID: user_id } }
    );
    // console.log(JSON.parse(JSON.stringify(admin)));
    // if (!admin) return res.send(new ErrorResponse(false, 404, 'not found', null))

    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.search_admin = async (req, res) => {
  try {
    const page = req.body.page || 1;
    let search_fields = req.body.search_fields || [];
    let search_string = req.body.search_string;
    let role = req.body.role;
    let isActive = req.body.is_active;

    let where = {
      ...(role && role != "all" && { ROLE: role }),
      ...(typeof isActive === "boolean" && { ACTIVE: !!isActive }),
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

    const countTx = await ADMIN.count({ where });

    const { limit, total_page, item_from, item_to, offset } = pagination(
      countTx,
      page
    );

    let admins = await ADMIN.findAll({
      where,
      limit,
      offset,
      order: [["UPDATED_DATE", "DESC"]],
    });

    const data = {
      limit_page: limit,
      total_item: countTx,
      total_page,
      current_page: page,
      item_from,
      item_to,
      items: admins,
    };

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};
