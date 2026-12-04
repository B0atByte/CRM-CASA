// LOCAL TEST ONLY — simulates the Jaymart J Point partner API on this machine.
// NOT the real J Point. Points here are fake and never touch any real customer wallet.
// Never deploy. Run: node local-jpoint-stub.js   (listens on 127.0.0.1:4598)
//
// Implements the endpoints e-loyalty-api/v1/service/jpoint.js calls:
//   POST /partner/auth                         -> { data: { authToken } }
//   GET  /partner/member?identity=<phone>      -> { data: <member> } | 404
//   GET  /partner/member/phone-identity?telephone=&identity=  -> { data: <member> } | 404
//   POST /partner/member/register              -> { data: <member> }
//   POST /partner/credit/usage                 -> burn points, { data: {...} }
//
// State persists in local-jpoint-stub.members.json so balances survive restarts.
const http = require('http');
const fs = require('fs');
const { URL } = require('url');

const STORE = __dirname + '/local-jpoint-stub.members.json';
const START_POINTS = 500; // every simulated member starts with 500 fake points
let members = {};         // keyed by telephone
try { members = JSON.parse(fs.readFileSync(STORE, 'utf8')); } catch {}
const save = () => fs.writeFileSync(STORE, JSON.stringify(members, null, 1));

let seq = Object.keys(members).length + 1;
const makeMember = (telephone, identity, extra = {}) => {
  const accountNumber = 'JPTEST' + String(seq++).padStart(6, '0');
  const m = {
    accountNumber,
    memberCode: accountNumber,
    telephone,
    identityCardNumber: identity || '',
    firstName: extra.firstName || '[TEST]',
    lastName: extra.lastName || 'JPoint',
    tier: { name: 'Classic' },
    credits: [{ creditType: 'POINT', creditAmount: START_POINTS }],
  };
  members[telephone] = m;
  save();
  return m;
};

const readBody = (req) => new Promise((resolve) => {
  let b = '';
  req.on('data', (c) => (b += c));
  req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch { resolve({}); } });
});

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1:4598');
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
  console.log(new Date().toISOString(), req.method, u.pathname); // query/body omitted: may contain PII

  if (u.pathname === '/partner/auth' && req.method === 'POST') {
    return send(200, { data: { authToken: 'jptest-token-' + Date.now() } });
  }

  if (u.pathname === '/partner/member' && req.method === 'GET') {
    const m = members[u.searchParams.get('identity')];
    return m ? send(200, { data: m }) : send(404, { message: 'not found' });
  }

  if (u.pathname === '/partner/member/phone-identity' && req.method === 'GET') {
    const m = members[u.searchParams.get('telephone')];
    // real API 404s when the member does not exist -> caller then registers
    return m ? send(200, { data: m }) : send(404, { message: 'not found' });
  }

  if (u.pathname === '/partner/member/register' && req.method === 'POST') {
    const b = await readBody(req);
    const m = members[b.telephone] || makeMember(b.telephone, b.identityCardNumber, b);
    return send(200, { data: m });
  }

  // TEST HELPER (not a real J Point endpoint): set a member's POINT balance to any value
  // so we can test redeem/burn against a known balance (e.g. 1000). body: { telephone? , memberCode? , amount }
  if (u.pathname === '/test/set-balance' && req.method === 'POST') {
    const b = await readBody(req);
    const m = members[b.telephone] || Object.values(members).find((x) => x.memberCode === b.memberCode);
    if (!m) return send(404, { message: 'member not found' });
    let pt = m.credits.find((c) => c.creditType === 'POINT');
    if (!pt) { pt = { creditType: 'POINT', creditAmount: 0 }; m.credits.push(pt); }
    pt.creditAmount = Number(b.amount) || 0;
    save();
    return send(200, { data: { memberCode: m.memberCode, telephone: m.telephone, creditAmount: pt.creditAmount } });
  }

  if (u.pathname === '/partner/credit/usage' && req.method === 'POST') {
    const b = await readBody(req);
    const m = Object.values(members).find((x) => x.memberCode === b.memberCode);
    if (!m) return send(404, { message: 'member not found' });
    const pt = m.credits.find((c) => c.creditType === 'POINT');
    const amount = Number(b.creditUsageAmount) || 0;
    if (pt.creditAmount < amount) return send(400, { message: 'insufficient points' });
    pt.creditAmount -= amount; // real burn in the simulation
    save();
    return send(200, { data: { requestNumber: b.requestNumber, remaining: pt.creditAmount, status: 'Success' } });
  }

  send(404, { message: 'unknown endpoint' });
}).listen(4598, '127.0.0.1', () => console.log('local J Point stub on 127.0.0.1:4598 (FAKE points)'));
