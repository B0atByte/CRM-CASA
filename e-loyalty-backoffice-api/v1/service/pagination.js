const pagination = (count, page, limit = 20) => {
  let total_page = 0;
  let item_from = 0;
  let item_to = 0;
  if (count > 0) {
    total_page = Math.ceil(count / limit);
    if (page != undefined || page != null) {
      page = parseInt(page);
      if (page < 1) {
        page = 1;
      }
    }
  }

  let offset = (page - 1) * limit;
  if (offset >= 0) {
    item_from = offset + 1;
    item_to = Math.min(offset + limit, count);
  } else {
    offset = 0;
  }
  return { limit, total_page, item_from, item_to, offset };
};

module.exports = {
  pagination,
};
