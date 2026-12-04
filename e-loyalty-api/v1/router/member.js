const express = require('express');
const { find_all } = require('../controller/member');
const router = express.Router();

router.get('/', find_all)

module.exports = router;