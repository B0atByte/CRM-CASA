const express = require('express');
const { find_all, find_one } = require('../controller/privilege');

const router = express.Router();

router.get(`/list`, find_all);
router.get(`/detail/:id`, find_one);

module.exports = router;