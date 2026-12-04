const express = require('express');
const { find_all, get_section_banners } = require('../controller/section');

const router = express.Router();

router.get(`/`, find_all);
router.get(`/get_section_banners`, get_section_banners);

module.exports = router;