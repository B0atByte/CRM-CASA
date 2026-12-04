const express = require('express');
const { get_stamp_by_user } = require('../controller/stamp');
const router = express.Router();

router.get(`/get_stamp_by_user`, get_stamp_by_user);

module.exports = router;