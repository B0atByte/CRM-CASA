const express = require('express');
const { create_consent, find_all, accept_consent, get_consent, get_consent_v2, accept_consent_v2 } = require('../controller/consent');
const router = express.Router();

router.post('/get_consent', get_consent)
router.post('/accept_consent', accept_consent)

router.post('/get_consent_v2', get_consent_v2)
router.post('/accept_consent_v2', accept_consent_v2)

router.get('/', find_all)
router.post('/create', create_consent)

module.exports = router;