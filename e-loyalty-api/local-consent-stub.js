// LOCAL TEST ONLY - stands in for the external consent system (CONSENT_HOLDING) on this machine.
// Never deploy. Run: node local-consent-stub.js  (listens on 127.0.0.1:4599)
const http = require('http');

const items = {
  CASA_TEST_TERMS: {
    consent_key: 'CASA_TEST_TERMS',
    consent_content: {
      consent_content_version_th:
        '<h3>[ทดสอบ] ข้อกำหนดและเงื่อนไขการใช้งาน</h3><p>ข้อความนี้เป็นข้อตกลงจำลองสำหรับทดสอบระบบบนเครื่อง local เท่านั้น ไม่ใช่ข้อตกลงจริงของบริษัท</p>',
    },
  },
  CASA_TEST_PRIVACY: {
    consent_key: 'CASA_TEST_PRIVACY',
    consent_content: {
      consent_content_version_th:
        '<h3>[ทดสอบ] นโยบายความเป็นส่วนตัว</h3><p>ข้อความนี้เป็นนโยบายจำลองสำหรับทดสอบระบบบนเครื่อง local เท่านั้น</p>',
    },
  },
};

// Remembers who accepted what (like the real system), so check=true returns only pending items.
const fs = require('fs');
const STORE = __dirname + '/local-consent-stub.accepted.json';
let accepted = {};
try { accepted = JSON.parse(fs.readFileSync(STORE, 'utf8')); } catch {}

http
  .createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      console.log(new Date().toISOString(), req.method, req.url); // body omitted: contains PII
      const b = JSON.parse(body || '{}');
      let data = {};
      if (req.url === '/events/get_consent') {
        const done = accepted[b.subject] || [];
        data = (b.consent_key || '').split(',')
          .filter((k) => !(b.check && done.includes(k)))
          .map((k) => items[k]).filter(Boolean);
      } else if (req.url === '/events/accept_consent') {
        const subject = b.mobile_no || b.subject;
        if (subject) {
          accepted[subject] = [...new Set([...(accepted[subject] || []), ...[].concat(b.consent_key || [])])];
          fs.writeFileSync(STORE, JSON.stringify(accepted));
        }
        data = { accepted: true };
      } else if (req.url === '/card/employee-check') {
        // Stands in for the external Jaymart employee-check API (CARD_URL).
        // Test machine: always "not an employee" so normal members get their normal cards.
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ is_employee: false }));
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ data }));
    });
  })
  .listen(4599, '127.0.0.1', () => console.log('local consent stub on 127.0.0.1:4599'));
