const { SuccessResponse, InternalErrorResponse } = require("../common/response");
const { success_log, error_log } = require("../service/log");

module.exports.create = async (req, res) => {
  try {

    const { status, path, message}  = req.body 
    if (status) {
      success_log(message,path)
    } else {
      error_log(message,path, 500)
    }

    
    return res.send(new SuccessResponse(true, 'log create success', null))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}