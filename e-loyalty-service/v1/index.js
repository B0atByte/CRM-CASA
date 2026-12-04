const express = require('express');

const router = express.Router();
const multer  = require('multer');
const upload = multer();

router.use("/casa_pos",upload.any(), require("./router/casa_pos"));

module.exports = router;