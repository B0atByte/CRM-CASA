const {
  InternalErrorResponse,
  SuccessResponse,
  ErrorResponse,
} = require("../common/response");
const BRAND = require("../model/brand");

const toBool = (v) => v === true || v === "true" || v === 1 || v === "1";

// GET /brand  -> all brands, ordered for display (back office list + member filter)
module.exports.find_all = async (req, res) => {
  try {
    const brands = await BRAND.findAll({
      order: [
        ["SORT_ORDER", "ASC"],
        ["BRAND_ID", "ASC"],
      ],
    });
    return res.send(new SuccessResponse(true, "success", brands));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

// GET /brand/detail/:brand_id
module.exports.find_one = async (req, res) => {
  try {
    const id = parseInt(req.params.brand_id, 10);
    if (!Number.isInteger(id) || id <= 0)
      return res.send(new ErrorResponse(false, 400, "invalid brand_id", null));
    const brand = await BRAND.findByPk(id, {});
    return res.send(new SuccessResponse(true, "success", brand));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

// POST /brand/create
module.exports.create_brand = async (req, res) => {
  try {
    const {
      brand_code,
      brand_name_th,
      brand_name_en,
      brand_logo,
      brand_color,
      branch_url,
      is_beverage,
      sort_order,
    } = req.body;

    if (!brand_code)
      return res.send(new ErrorResponse(false, 400, "brand_code is required", null));

    const so = parseInt(sort_order, 10);

    const brand = await BRAND.create({
      BRAND_CODE: brand_code,
      BRAND_NAME_TH: brand_name_th,
      BRAND_NAME_EN: brand_name_en,
      BRAND_LOGO: brand_logo || null,
      BRAND_COLOR: brand_color || null,
      BRANCH_URL: branch_url || null,
      IS_BEVERAGE: toBool(is_beverage),
      SORT_ORDER: Number.isInteger(so) ? so : 0,
      STATUS: "Published",
      CREATE_BY: req.user,
    });

    return res.send(new SuccessResponse(true, "success", brand));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

// PATCH /brand/update  (only fields present in the body are changed)
module.exports.update_brand = async (req, res) => {
  try {
    const {
      brand_id,
      brand_code,
      brand_name_th,
      brand_name_en,
      brand_logo,
      brand_color,
      branch_url,
      is_beverage,
      sort_order,
    } = req.body;

    if (!brand_id)
      return res.send(new ErrorResponse(false, 400, "brand_id is required", null));

    const patch = { UPDATE_BY: req.user };
    if (brand_code !== undefined) patch.BRAND_CODE = brand_code;
    if (brand_name_th !== undefined) patch.BRAND_NAME_TH = brand_name_th;
    if (brand_name_en !== undefined) patch.BRAND_NAME_EN = brand_name_en;
    if (brand_logo !== undefined) patch.BRAND_LOGO = brand_logo;
    if (brand_color !== undefined) patch.BRAND_COLOR = brand_color;
    if (branch_url !== undefined) patch.BRANCH_URL = branch_url;
    if (is_beverage !== undefined) patch.IS_BEVERAGE = toBool(is_beverage);
    if (sort_order !== undefined) {
      const so = parseInt(sort_order, 10);
      if (!Number.isInteger(so))
        return res.send(new ErrorResponse(false, 400, "invalid sort_order", null));
      patch.SORT_ORDER = so;
    }

    await BRAND.update(patch, { where: { BRAND_ID: brand_id } });
    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

// PATCH /brand/change_status  (Published / Unpublished)
module.exports.change_status = async (req, res) => {
  try {
    const { brand_id, status } = req.body;
    if (!brand_id)
      return res.send(new ErrorResponse(false, 400, "brand_id is required", null));

    await BRAND.update(
      { STATUS: status, UPDATE_BY: req.user },
      { where: { BRAND_ID: brand_id } }
    );
    return res.send(new SuccessResponse(true, "success", null));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};
