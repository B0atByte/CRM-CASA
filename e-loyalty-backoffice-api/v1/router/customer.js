const express = require('express');
const { find_all, find_one, get_profile, search_profile, report_profile, search_dashboard_gender, search_dashboard_age_range, search_dashboard_branch } = require('../controller/customer');

const router = express.Router();

router.get(`/`, find_all);
router.post(`/search_customer`, search_profile);
router.get(`/detail/:id`, find_one);
router.get(`/profile`, get_profile);
router.post(`/report_customer`, report_profile);
router.post(`/search_dashboard_gender`, search_dashboard_gender);
router.post(`/search_dashboard_age_range`, search_dashboard_age_range);
router.post(`/search_dashboard_branch`, search_dashboard_branch);

module.exports = router;