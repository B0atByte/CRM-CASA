const express = require('express');
const { find_all, profile, profile_jpoint, update_profile } = require('../controller/profile');
const router = express.Router();

router.get('/', profile)
router.post('/update', update_profile)
router.get('/profile_jpoint', profile_jpoint)


module.exports = router;