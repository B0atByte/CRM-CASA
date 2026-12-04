const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const BLOG = require('../model/blog');

module.exports.find_all = async (req, res) => {
  try {
    console.log('blog find_all');
    const blogs = await BLOG.findAll({})

    return res.send(new SuccessResponse(true, 'blogs find_all success', blogs));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
}
module.exports.find_one = async (req, res) => {
  try {
    console.log('blog find one');
    console.log();
    const id = parseInt(req.params.id, 10)
    if (!Number.isInteger(id) || id <= 0)
      return res.send(new ErrorResponse(false, 400, 'invalid id', null))
    const blog = await BLOG.findOne({ where : { BLOG_ID : id }})

    return res.send(new SuccessResponse(true, 'blog find one success', blog));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
}