const express = require('express');
const { create_banner, find_one, find_all } = require('../controller/banner');

const router = express.Router();

router.get(`/section/:section`, find_all);

module.exports = router;