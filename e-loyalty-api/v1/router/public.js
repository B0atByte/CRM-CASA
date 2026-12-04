const express = require('express');
const { banner } = require('../controller/public');

const router = express.Router();

router.get(`/banner/:name`, banner);

module.exports = router;