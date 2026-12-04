const express = require('express');
const { create } = require('../controller/log');
const router = express.Router();

router.post('/create', create)
// router.get('/profile', profile)


module.exports = router;