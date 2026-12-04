const express = require('express');
const { token, login } = require('../controller/auth');

const router = express.Router();

router.post(`/token`, token);
router.post(`/login`, login);

module.exports = router;