const axios = require('axios');
const moment = require("moment/moment");

const success_log = (message, path) => {
  axios.post(`${process.env.CENTRALIZE_LOG_URL}/api/log/create`,{
    app: "CASA-API",
    message: message,
    level: "info",
    path : path,
    status_code: 200,
    timestamp : moment()
  },{
    headers : {
      'Content-Type': 'application/json',
      'x-api-key': process.env.CENTRALIZE_LOG_KEY,
    }
  })
}
const error_log = (message, path, status_code) => {
  axios.post(`${process.env.CENTRALIZE_LOG_URL}/api/log/create`,{
    app: "CASA-API",
    message: message,
    level: "error",
    path : path,
    status_code: status_code,
    timestamp : moment()
  },{
    headers : {
      'Content-Type': 'application/json',
      'x-api-key': process.env.CENTRALIZE_LOG_KEY,
    }
  })
}

module.exports = {
	success_log,
	error_log
}