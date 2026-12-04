const {
  SuccessResponse,
  InternalErrorResponse,
} = require("../common/response");
const SHOP = require("../model/shop");

module.exports.find_all = async (req, res) => {
  try {
    const shops = await SHOP.findAll();

    return res.send(new SuccessResponse(true, "shop find_all success", shops));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.get_shop = async (req, res) => {
  try {
    const shop = await SHOP.findAll({
      where: {},
      order: [["SHOP_ID", "ASC"]],
    });
    console.log(JSON.parse(JSON.stringify(shop)));
    return res.send(new SuccessResponse(true, "success", shop));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};

module.exports.create = async (req, res) => {
  try {
    return res.send(new SuccessResponse(true, "shop create success", null));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
};
