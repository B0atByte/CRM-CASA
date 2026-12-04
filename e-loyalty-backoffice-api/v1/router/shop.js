const express = require('express');
const { find_all, create, get_shop } = require('../controller/shop');

const router = express.Router();

router.get(`/list`, find_all);
router.get(`/get_shop`, get_shop);
router.post(`/create`, create);

module.exports = router;