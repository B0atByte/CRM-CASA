const express = require('express');
const { find_all, find_one, get_profile, create, search_admin, update } = require('../controller/admin');

const router = express.Router();

router.get(`/`, find_all);
router.post(`/search_admin`, search_admin);
router.get(`/detail/:id`, find_one);
router.get(`/profile`, get_profile);
router.post(`/create`, create);
router.post(`/update`, update);

module.exports = router;