const express = require("express");
const {
  find_all,
  find_one,
  create_brand,
  update_brand,
  change_status,
} = require("../controller/brand");

const router = express.Router();

router.get(`/`, find_all);
router.get(`/detail/:brand_id`, find_one);
router.post(`/create`, create_brand);
router.patch(`/update`, update_brand);
router.patch(`/change_status`, change_status);

module.exports = router;
