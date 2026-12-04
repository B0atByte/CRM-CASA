const express = require('express');
const { create_banner, find_one, find_all, update_banner, change_status, search_banner_by_section_id, banner_by_section_id } = require('../controller/banner');
const multer  = require('multer');
const upload = multer();

const router = express.Router();


router.get(`/section/:section`, find_all);
router.post(`/search_section_by_id`, search_banner_by_section_id);
router.get(`/detail/:banner_id`, find_one);
router.get(`/banner_by_section_id`, banner_by_section_id);
router.post(`/create`, create_banner);
router.patch(`/update`, update_banner);
router.patch(`/change_status`, change_status);

module.exports = router;