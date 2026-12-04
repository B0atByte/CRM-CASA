const axios = require('axios');

// ฟังก์ชันสำหรับตรวจสอบเวลาในช่วง
function check_current_time_effective_period(start, end) {
  // แปลงเวลาปัจจุบันเป็น `HH:mm` format
  const now = new Date();
  console.log(now);
  
  const currentTime = now.toTimeString().slice(0, 5);
  console.log(currentTime);

  // เปรียบเทียบเวลาในรูปแบบ `HH:mm`
  return currentTime >= start && currentTime <= end && now.getDay() === 5 ;
}

function check_redeem_limit_type(params) {
  
}

const username = process.env.SERVICE_USERNAME;
const password = process.env.SERVICE_PASSWORD;
const encodedCredentials = btoa(`${username}:${password}`);

async function hook_receipt(body) {
  await axios.post(`${process.env.SERVICE_URL}/api/v1/purchase/check_receipt`, body, {
    headers: {
      Authorization: `Basic ${encodedCredentials}`
    }
  })
}

module.exports = {
  check_current_time_effective_period,
  hook_receipt
}