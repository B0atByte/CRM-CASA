const express = require('express');
const { login, register, verify_phone_number, verify_phone_number_and_identity, connect_jpoint, auth } = require('../controller/auth');
const router = express.Router();

router.post('/login', login)
router.post('/register', register)
router.post('/verify_phone_number', verify_phone_number)
router.post('/verify_phone_number_and_identity', verify_phone_number_and_identity)
router.post('/connect_jpoint', auth, connect_jpoint)

module.exports = router;