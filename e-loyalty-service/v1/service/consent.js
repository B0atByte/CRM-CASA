const axios = require('axios');

const get_consent = async (body) => {
  console.log(body);
  try {
    let res =  await axios.post(`${process.env.CONSENT_URL}/api/event/get/uncheck`, body, {
      headers : {
        'x-api-key' : process.env.CONSENT_API_KEY
      }
    });
    // console.log('get_consent get',res);
    return res.data.data
  } catch (error) {
    console.log('get_consent error',error);
    return error
  }
}

const accept_consent = async (body) => {
  console.log(body);
  try {
    let res =  await axios.post(`${process.env.CONSENT_URL}/api/event/accept`, body, {
      headers : {
        'x-api-key' : process.env.CONSENT_API_KEY
      }
    });
    console.log('accept_consent get',res);
    return res.data.data
  } catch (error) {
    console.log('accept_consent error',error);
    return error
  }
}

module.exports = {
  get_consent,
  accept_consent
}