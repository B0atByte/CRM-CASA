const express = require('express');
const { request_otp, verify_otp } = require('../controller/otp');
const router = express.Router();

router.post('/request_otp', request_otp)
router.post('/verify_otp', verify_otp)

module.exports = router;