const express = require('express');
const { find_all, create, search_blog, find_one, update, change_status } = require('../controller/blog');

const router = express.Router();

router.get(`/list`, find_all);
router.get(`/detail/:id`, find_one);
router.post(`/search_blog`, search_blog);
router.post(`/create`, create);
router.post(`/update`, update);
router.patch(`/change_status`, change_status);

module.exports = router;