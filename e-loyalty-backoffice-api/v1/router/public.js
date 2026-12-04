const express = require('express');
const { banner } = require('../controller/public');
const { upload } = require('../controller/upload');

const router = express.Router();

router.get(`/:path/:name`, banner);

module.exports = router;