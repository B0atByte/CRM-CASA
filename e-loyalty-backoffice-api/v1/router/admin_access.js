const express = require('express');
const { find_all } = require('../controller/admin_access');

const router = express.Router();

router.post(`/find_all`, find_all);

module.exports = router;