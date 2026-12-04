const express = require("express");
const {
  find_all,
  create,
  get_category,
  update,
  change_status,
  find_one,
  search_coupon,
  download_qrcode,
  search_coupon_items,
  report_coupon_items,
  report_coupon,
  template_coupon_items,
  upload_coupon_items,
  search_dashboard_gender,
  get_coupon,
  search_dashboard_age_range,
  search_dashboard_branch,
  add_coupon_items,
} = require("../controller/coupon");

const router = express.Router();

router.get(`/list`, find_all);
router.get(`/get_coupon`, get_coupon);
router.post(`/search_coupon`, search_coupon);
router.post(`/search_coupon_items`, search_coupon_items);
router.get(`/detail/:id`, find_one);
router.get(`/category`, get_category);
router.post(`/create`, create);
router.post(`/update`, update);
router.patch(`/change_status`, change_status);
router.post(`/download_code/:coupon_code`, download_qrcode);
router.post(`/report_coupon_items`, report_coupon_items);
router.post(`/report_coupon`, report_coupon);
router.get(`/template_coupon_items`, template_coupon_items);
router.post(`/upload_coupon_items/:coupon_id`, upload_coupon_items);
router.post(`/search_dashboard_gender`, search_dashboard_gender);
router.post(`/search_dashboard_age_range`, search_dashboard_age_range);
router.post(`/search_dashboard_branch`, search_dashboard_branch);
router.post(`/add_coupon_items`, add_coupon_items);

module.exports = router;
