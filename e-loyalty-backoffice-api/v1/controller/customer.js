const bcrypt = require("bcryptjs");
const {
  InternalErrorResponse,
  SuccessResponse,
  ErrorResponse,
} = require("../common/response");
const { synced } = require("../config/connect");
const ADMIN = require("../model/admin");
const PROFILE = require("../model/profile");
const { Op, Sequelize } = require("sequelize");
const { pagination } = require("../service/pagination");
const CARD_ITEM = require("../model/card_item");
const CARD = require("../model/card");
const sequelize = require("../config/connect");
const { getAgeRangeDates } = require("../service/datetime");
const SHOP = require("../model/shop");

module.exports.find_all = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    let customer = await PROFILE.findAll({
      include: [],
    });

    return res.send(new SuccessResponse(true, "success", customer));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.find_one = async (req, res) => {
  console.log("find_one");
  console.log("find_one req.admin", req.admin);
  console.log("find_one req.admin", req.admin);
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0)
      return res.send(new ErrorResponse(false, 400, "invalid id", null));
    const include = [
      {
        model: CARD_ITEM,
        include: [{ model: CARD }],
      },
    ];

    const profile = await PROFILE.findOne({
      include,
      where: { PROFILE_ID: id },
    });

    return res.send(new SuccessResponse(true, "success", profile));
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

module.exports.search_profile = async (req, res) => {
  try {
    let page = req.body.page || 1;
    let birth_month = req.body.birth_month;
    let register_period = req.body.register_period
      ? req.body.register_period
      : null;
    let last_login_period = req.body.last_login_period
      ? req.body.last_login_period
      : null;
    let search_fields = req.body.search_fields || [];
    let search_string = req.body.search_string;

    var where = {
      ...(register_period?.start_date &&
        register_period?.end_date && {
          CREATE_DATE: {
            [Op.between]: [
              `${register_period.start_date}`,
              `${register_period.end_date}`,
            ],
          },
        }),
      ...(last_login_period?.start_date &&
        last_login_period?.end_date && {
          LAST_LOGIN: {
            [Op.between]: [
              `${last_login_period.start_date}`,
              `${last_login_period.end_date}`,
            ],
          },
        }),
      ...(birth_month && {
        [Op.and]: [
          Sequelize.where(
            Sequelize.fn(
              "EXTRACT",
              Sequelize.literal('MONTH FROM "BIRTHDATE"')
            ),
            "=",
            birth_month
          ),
        ],
      }),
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

    const countTx = await PROFILE.count({ where });

    const { limit, total_page, item_from, item_to, offset } = pagination(
      countTx,
      page
    );

    let customers = await PROFILE.findAll({
      where,
      limit,
      offset,
      order: [["UPDATE_DATE", "DESC"]],
    });

    let items = await Promise.all(
      customers.map(async (customer) => {
        const _customer = customer.get();
        const [countPrivilege] = await Promise.all([
          CARD_ITEM.count({ where: { PROFILE_ID: _customer.PROFILE_ID } }),
        ]);
        return {
          ..._customer,
          PRIVILEGE: countPrivilege > 0,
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

module.exports.report_profile = async (req, res) => {
  try {
    let birth_month = req.body.birth_month;
    let register_period = req.body.register_period
      ? req.body.register_period
      : null;
    let last_login_period = req.body.last_login_period
      ? req.body.last_login_period
      : null;
    let search_fields = req.body.search_fields || [];
    let search_string = req.body.search_string;

    var where = {
      ...(register_period.start_date &&
        register_period.end_date && {
          CREATE_DATE: {
            [Op.between]: [
              `${register_period.start_date}`,
              `${register_period.end_date}`,
            ],
          },
        }),
      ...(last_login_period?.start_date &&
        last_login_period?.end_date && {
          LAST_LOGIN: {
            [Op.between]: [
              `${last_login_period.start_date}`,
              `${last_login_period.end_date}`,
            ],
          },
        }),
      ...(birth_month && {
        [Op.and]: [
          Sequelize.where(
            Sequelize.fn(
              "EXTRACT",
              Sequelize.literal('MONTH FROM "BIRTHDATE"')
            ),
            "=",
            birth_month
          ),
        ],
      }),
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

    let customers = await PROFILE.findAll({
      where,
      order: [["UPDATE_DATE", "DESC"]],
    });

    const data = {
      items: customers,
    };

    return res.send(new SuccessResponse(true, "success", data));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.search_dashboard_gender = async (req, res) => {
  try {
    const { register_period, status, branch_id } = req.body;
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    const genders = ["Male", "Female"];
    let items = [];
    let total_item = 0;
    for (const gender of genders) {
      const count = await PROFILE.count({
        where: {
          GENDER: gender,
          ...(register_period &&
            register_period.start_date &&
            register_period.end_date && {
              CREATE_DATE: {
                [Op.between]: [
                  `${register_period.start_date}`,
                  `${register_period.end_date}`,
                ],
              },
            }),
          // ...(status && { STATUS: status }),
          ...(branch_id && { SHOP_ID: branch_id }),
        },
      });
      total_item += count;
      items.push({ label: gender, value: count });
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
    const { register_period, status, branch_id } = req.body;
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
        const count = await PROFILE.count({
          where: {
            BIRTHDATE: {
              [Op.between]: [start, end],
            },
            ...(register_period &&
              register_period.start_date &&
              register_period.end_date && {
                CREATE_DATE: {
                  [Op.between]: [
                    `${register_period.start_date}`,
                    `${register_period.end_date}`,
                  ],
                },
              }),
            // ...(status && { STATUS: status }),
            ...(branch_id && { SHOP_ID: branch_id }),
          },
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
    const { register_period, status, branch_id } = req.body;
    const tempData = {};
    let total_item = 0;
    const shops = await SHOP.findAll({
      where: { ...(branch_id && { SHOP_ID: branch_id }) },
    });
    await Promise.all(
      shops.map(async (shop) => {
        const { SHOP_ID, SHOP_NAME } = shop.get();
        await PROFILE.findAll({
          attributes: [
            [sequelize.fn("DATE", sequelize.col("CREATE_DATE")), "CREATE_DATE"],
            [sequelize.fn("COUNT", sequelize.col("PROFILE_ID")), "count"],
          ],
          where: {
            SHOP_ID,
            ...(register_period &&
              register_period.start_date &&
              register_period.end_date && {
                CREATE_DATE: {
                  [Op.between]: [
                    `${register_period.start_date}`,
                    `${register_period.end_date}`,
                  ],
                },
              }),
            // ...(status && { STATUS: status }),
          },
          group: [sequelize.fn("DATE", sequelize.col("CREATE_DATE"))],
        }).then((users) => {
          for (const user of users) {
            const date = user.dataValues.CREATE_DATE;
            const count =
              typeof user.dataValues.count === "string"
                ? parseInt(user.dataValues.count)
                : user.dataValues.count;

            if (!tempData[date]) {
              tempData[date] = [];
            }

            tempData[date].push({
              label: SHOP_NAME,
              value: count,
            });
            total_item += count;
          }
        });
      })
    );

    let items = [];
    for (const [date, shops] of Object.entries(tempData)) {
      items.push({
        label: date,
        value: shops,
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
