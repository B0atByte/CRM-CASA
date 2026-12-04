// Verify a LINE ID token with LINE's official endpoint instead of trusting a
// client-supplied JWT. Checks the signature, audience (our channel) and expiry.
// Set LINE_CHANNEL_ID to the LINE Login channel id that issued the LIFF token.
const verify_line_id_token = async (idToken) => {
  const channelId = process.env.LINE_CHANNEL_ID;
  if (!channelId || !idToken) return null;
  try {
    const body = new URLSearchParams({ id_token: idToken, client_id: channelId }).toString();
    const res = await fetch('https://api.line.me/oauth2/v2.1/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!res.ok) {
      console.log('verify_line_id_token failed', res.status);
      return null;
    }
    const data = await res.json(); // { sub, aud, iss, exp, name, picture, ... }
    if (!data || !data.sub) return null;
    return data;
  } catch (e) {
    console.log('verify_line_id_token error', e.message);
    return null;
  }
};

module.exports = { verify_line_id_token };
