const fs = require('fs');
const path = require('path');
const axios = require('axios');
const iconv = require('iconv-lite');
const { bin2hex } = require('./util');

// Which SMS backend to use. Local/test defaults to "stub" (no real SMS, no cost).
// Set SMS_PROVIDER=thaibulksms in production to actually send.
const provider = () => (process.env.SMS_PROVIDER || 'stub').toLowerCase();

// Hard cap on REAL SMS sends so testing can't burn ThaiBulkSMS credits.
// Persisted to a file (survives API restarts); SMS_REAL_CAP overrides, 0 = unlimited.
const SMS_CAP = parseInt(process.env.SMS_REAL_CAP || '5', 10);
const COUNT_FILE = path.join(__dirname, '..', '..', '.sms-real-count');
// ponytail: no file lock — OTP sends are manual/low-rate, a read-write race here is harmless.
function real_sent_count() {
  try { return parseInt(fs.readFileSync(COUNT_FILE, 'utf8').trim(), 10) || 0; } catch { return 0; }
}
function bump_real_count() {
  const n = real_sent_count() + 1;
  try { fs.writeFileSync(COUNT_FILE, String(n)); } catch (e) { console.log('[OTP] count write failed', e.message); }
  return n;
}

// Keep the OTP text short (<=70 Thai chars = 1 credit).
function otp_message(otp, ref) {
  return `Casa Lapin: รหัส OTP ${otp} (Ref ${ref}) ใช้ได้ภายใน 5 นาที`;
}

// ThaiBulkSMS API v2 — plain UTF-8 text, HTTP Basic (API key:secret), force = credit type.
async function send_via_thaibulksms(to, message) {
  const params = new URLSearchParams();
  params.append('msisdn', to);
  params.append('message', message);
  if (process.env.TBS_SENDER) params.append('sender', process.env.TBS_SENDER);
  params.append('force', process.env.TBS_FORCE || 'corporate');

  const res = await axios.post(
    process.env.TBS_SMS_URL || 'https://api-v2.thaibulksms.com/sms',
    params,
    {
      auth: { username: process.env.TBS_API_KEY, password: process.env.TBS_API_SECRET },
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 15000,
    }
  );
  return res.data;
}

// Legacy jventures gateway (old provider): type 5, Thai text as UCS2 hex.
// Kept so the system can fall back if needed; set SMS_PROVIDER=legacy to use.
async function send_via_legacy(to, message) {
  const text = bin2hex(iconv.encode(message, 'ucs2'));
  const body = {
    user: process.env.SMS_USER,
    pass: process.env.SMS_PASS,
    type: 5,
    from: process.env.SMS_FROM,
    to,
    text,
    servid: process.env.SMS_SERVID,
  };
  const res = await axios.post(process.env.SMS_URL, body);
  return res.data;
}

// Dispatch. Never throws — OTP is already saved in DB, so a send failure must not
// break the request flow. Returns {sent, provider, info|error}.
async function send_otp(to, otp, ref) {
  const p = provider();
  const message = otp_message(otp, ref);
  const is_real = (p === 'thaibulksms' || p === 'legacy');

  // Cap guard: once the real-send limit is hit, stop sending and fall back to the
  // stub log so the OTP flow still works for testing — just no SMS, no cost.
  if (is_real && SMS_CAP > 0 && real_sent_count() >= SMS_CAP) {
    const used = real_sent_count();
    console.log(`\n========== [OTP CAPPED — real SMS limit ${used}/${SMS_CAP} reached, no SMS] ==========\n  to:  ${to}\n  OTP: ${otp}\n  ref: ${ref}\n  reset: .\\toggle-sms.ps1 reset\n========================================================================\n`);
    return { sent: false, provider: 'capped', info: { cap: SMS_CAP, used } };
  }

  try {
    if (p === 'thaibulksms') {
      const info = await send_via_thaibulksms(to, message);
      const n = bump_real_count();
      console.log(`[OTP][thaibulksms] sent -> ${to} (${n}/${SMS_CAP}) ${JSON.stringify(info)}`);
      return { sent: true, provider: p, info, count: n, cap: SMS_CAP };
    }
    if (p === 'legacy') {
      const info = await send_via_legacy(to, message);
      const n = bump_real_count();
      console.log(`[OTP][legacy] sent -> ${to} (${n}/${SMS_CAP})`);
      return { sent: true, provider: p, info, count: n, cap: SMS_CAP };
    }
    // stub: do NOT send a real SMS — print the code so it can be read in the log.
    console.log(`\n========== [OTP STUB — no real SMS] ==========\n  to:  ${to}\n  OTP: ${otp}\n  ref: ${ref}\n==============================================\n`);
    return { sent: false, provider: 'stub', info: null };
  } catch (err) {
    const detail = (err.response && err.response.data) || err.message;
    console.log('[OTP] send FAILED via', p, '->', JSON.stringify(detail));
    return { sent: false, provider: p, error: detail };
  }
}

function random_code(length) {
  var result = '';
  var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890';
  var charactersLength = characters.length;
  for (var i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

module.exports = {
  send_otp,
  random_code,
};
