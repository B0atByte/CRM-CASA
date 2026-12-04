const constants = require("./constants")

class BaseResponse {

  constructor(status, statusCode, message, data, errorData = null) {
    this.status = status
    this.statusCode = statusCode
    this.message = message
    this.data = data
    // this.error = errorData
  }
}

class SuccessResponse extends BaseResponse {
  constructor(status, message, data = null) {
    super(status, 200, message, data)
  }
}

class InternalErrorResponse extends BaseResponse {
  constructor(status, error) {
    super(status, constants.INTERNAL_ERROR, error.message)
  }
}

class ErrorResponse extends BaseResponse {
  constructor(status, statusCode, message, errorData = null) {
    super(status, statusCode, message, null, errorData)
  }
}

module.exports = {
  SuccessResponse,
  InternalErrorResponse,
  ErrorResponse
}