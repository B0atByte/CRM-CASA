const express = require('express');
const { find_all } = require('../controller/shop');
const router = express.Router();

router.get('/list', find_all)
// router.get('/profile', profile)


module.exports = router;