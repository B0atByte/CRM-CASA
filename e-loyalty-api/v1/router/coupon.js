const express = require('express');
const { find_all, find_one, search_coupon, redeem_coupon, get_my_coupon, coupon_item, usage_coupon, get_my_coupon_by_id, get_home_coupons } = require('../controller/coupon');

const router = express.Router();

router.get(`/list`, find_all);
router.get(`/home`, get_home_coupons);
router.get(`/detail/:id`, find_one);
router.get(`/item/:code`, coupon_item);
router.post(`/search_coupon`, search_coupon);
router.post(`/redeem`, redeem_coupon);
router.post(`/usage`, usage_coupon);
router.get(`/get_my_coupon`, get_my_coupon);
router.get(`/get_my_coupon_by_id/:coupon_id`, get_my_coupon_by_id);

module.exports = router;