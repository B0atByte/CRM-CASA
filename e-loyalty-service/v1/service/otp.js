const axios = require('axios');

const send_sms = async (body) => {
  console.log(body);
  try {
    let res =  await axios.post(process.env.SMS_URL, body);
    console.log(res);
    return res
  } catch (error) {
    console.log(error);
    return error
  }
}

function random_code(length) {
  var result           = '';
  var characters       = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890';
  var charactersLength = characters.length;
  for ( var i = 0; i < length; i++ ) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

module.exports = {
  send_sms,
  random_code
}