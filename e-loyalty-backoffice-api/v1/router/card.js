const express = require('express');
const { find_all, find_one, create, search_card, update, search_card_item, create_card_item, report_card_item, card_item_change_status, template_card_items, delete_card } = require('../controller/card');

const router = express.Router();

router.get(`/list`, find_all);
router.get(`/detail/:id`, find_one);
router.post(`/search_card`, search_card);
router.post(`/search_card_item`, search_card_item);
router.post(`/create`, create);
router.post(`/create_card_item`, create_card_item);
router.post(`/update`, update);
router.patch(`/card_item_change_status`, card_item_change_status);
router.post(`/report_card_item`, report_card_item);
router.get(`/template_card_items`, template_card_items);
router.delete(`/delete/:id`, delete_card);

module.exports = router;