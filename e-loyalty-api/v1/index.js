const express = require('express');
const rateLimit = require('express-rate-limit');
const { auth } = require('./controller/auth');
// const { auth } = require('./controller/auth');s

const router = express.Router();

// brute-force protection for credential/OTP endpoints.
// NOTE: behind a proxy/tunnel set app.set('trust proxy', ...) so the client IP
// (not the proxy) is used as the key, otherwise all users share one bucket.
const otpLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false, message: { status: false, status_code: 429, message: 'Too many attempts, please try again later' } });
const authLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false, message: { status: false, status_code: 429, message: 'Too many attempts, please try again later' } });

router.use("/auth", authLimiter, require("./router/auth"));
router.use("/profile", auth, require("./router/profile"));
router.use("/otp", otpLimiter, require("./router/otp"));
router.use("/consent", require("./router/consent"))
router.use("/banner", auth, require("./router/banner"));
router.use("/coupon", auth, require("./router/coupon"));
router.use("/card", auth, require("./router/card"));
router.use("/public", require("./router/public"));
router.use("/shop", require("./router/shop"));
router.use("/stamp",auth, require("./router/stamp"));
router.use("/privilege", auth, require("./router/privilege"));
router.use("/blog",auth, require("./router/blog"));
router.use("/log", require("./router/log"));

module.exports = router;