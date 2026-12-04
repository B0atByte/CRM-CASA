const express = require('express');
const { upload } = require('../controller/upload');

const router = express.Router();

router.post(`/`, upload);

module.exports = router;