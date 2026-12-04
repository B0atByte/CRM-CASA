const qrcode = require('qrcode');

const generate_code = async (length) => {
  let result = '';
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const charactersLength = characters.length;
  let counter = 0;
  while (counter < length) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
    counter += 1;
  }
  return result; 
}

const generate_qrcode = async (data) => {
  const qrcode_data_url = await qrcode.toDataURL(data)
  const base64_data = qrcode_data_url.replace(/^data:image\/png;base64,/, '');
  return base64_data
}

module.exports = {
  generate_code,
  generate_qrcode
}