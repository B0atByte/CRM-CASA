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

const get_consent_v2 = async (body, consent_api_key) => {
  console.log(body);
  try {
    let res =  await axios.post(`${process.env.CONSENT_HOLDING}/events/get_consent`, body, {
      headers : {
        'x-api-key' : consent_api_key
      }
    });
    // console.log('get_consent get',res);
    return res.data.data
  } catch (error) {
    console.log('get_consent error',error);
    return error.response ? error.response.data : error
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

const accept_consent_v2 = async (body, consent_api_key) => {
  console.log(body);
  console.log('consent_api_key',consent_api_key);
  
  try {
    let res =  await axios.post(`${process.env.CONSENT_HOLDING}/events/accept_consent`, body, {
      headers : {
        'x-api-key' : consent_api_key
      }
    });
    console.log('accept_consent get',res);
    return res.data.data
  } catch (error) {
    console.log('accept_consent error',error);
    return error.response ? error.response.data : error
  }
}

module.exports = {
  get_consent,
  get_consent_v2,
  accept_consent,
  accept_consent_v2
}