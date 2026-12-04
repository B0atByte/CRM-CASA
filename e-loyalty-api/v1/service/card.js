const axios = require('axios');

async function hook_card(body) {
  console.log('hook_card', body);
  
  return await axios.post(`${process.env.CARD_URL}`, body, {
    headers: {
      Authorization: `Bearer ${process.env.CARD_SECRET}`
    }
  })
}

module.exports = {
  hook_card,
}