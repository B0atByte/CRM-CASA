const express = require('express');
const { auth } = require('./controller/auth');
const multer  = require('multer');
const upload = multer();

const router = express.Router();

// router.use("/ekyc", require("./router/ekyc"));
// router.use("/consent", require("./router/consent"));
// router.use("/esignature", require("./router/esignature"));
router.use("/auth", require("./router/auth"));
router.use("/admin", auth, require("./router/admin"));
router.use("/customer", auth, require("./router/customer"));
router.use("/section", auth, require("./router/section"));
router.use("/brand", auth, require("./router/brand"));
router.use("/banner", upload.any(), auth, require("./router/banner"));
router.use("/upload", upload.any(), auth, require("./router/upload"));
router.use("/coupon", upload.any(), auth, require("./router/coupon"));
router.use("/card", upload.any(), auth, require("./router/card"));
router.use("/blog", upload.any(), auth, require("./router/blog"));
router.use("/shop", upload.any(), auth, require("./router/shop"));
// router.use("/admin_access", auth, require("./router/admin_access"));
router.use("/public", require("./router/public"));

// router.use("/menu", auth, require("./router/menu"));
// router.use("/configs", auth, require("./router/config"));

module.exports = router;