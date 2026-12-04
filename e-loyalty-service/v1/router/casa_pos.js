const express = require('express');
const { create, import_file, promotion } = require('../controller/casa_pos');
const router = express.Router();

router.post(`/create`, create);
router.post(`/import`, import_file);
router.post(`/promotion`, promotion);

module.exports = router;