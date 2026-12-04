const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const MAX_SIZE = 300 * 1024;
var path = require('path');

module.exports.banner = async (req, res) => {
  try {
    console.log('banner');
    console.log('find_one req.admin',req.admin);
    console.log('find_one req.admin',req.body);
    console.log('find_one req.admin',req.params);
    const filename = req.params.name

    console.log(path.join(__dirname, '..', '..', `files/banners/${filename}`));
    return res.sendFile(path.join(__dirname, '..', '..', `files/banners/${filename}`), {
      headers: { 'Content-Type': 'image/jpeg' }
    })
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}