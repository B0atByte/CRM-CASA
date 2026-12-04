const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const MAX_SIZE = 300 * 1024;

module.exports.upload = async (req, res) => {
  try {
    console.log('find_one');
    console.log('find_one req.admin',req.admin);
    console.log('find_one req.role',req.role);

    const file = Buffer.from(req.files[0].buffer);

    console.log('upload file',file);

    if (file.size > MAX_SIZE) {
      return res.send(new ErrorResponse(false, 400, 'File size exceeds the limit of 300KB.', null))
    }

    return res.send(new SuccessResponse(true, 'success', null));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}