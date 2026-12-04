// e-loyalty-api/jpoint-tests/redeem-scenarios.js
// ------------------------------------------------------------------------------------
// เทส redeem คูปอง J Point ผ่าน member API จริง (POST /api/v1/coupon/redeem) 2 เคส:
//   A) แต้มไม่พอ (5 แต้ม, คูปอง 300) -> ต้อง "ปฏิเสธสะอาด": แต้มไม่ถูกตัด, คูปองไม่ถูกจอง,
//      ไม่มี COUPON_REDEEM ค้าง   (เคสที่เคยเป็นบั๊ก dangling)
//   B) แต้มพอ (1000 แต้ม) -> สำเร็จ: 1000->700, คูปองถูกจอง, มี COUPON_REDEEM
// ข้อมูลทั้งหมดเป็นข้อมูลเทส (ZZZTEST + บัตรปลอม 1000000000001) และลบทิ้งทุกครั้ง
//
// ต้องรันพร้อมกัน 3 อย่าง: DB (Docker 5440), member API (4501), J Point stub (4598)
// วิธีรัน:  cd e-loyalty-api ; node jpoint-tests/redeem-scenarios.js
// ------------------------------------------------------------------------------------
const path = require('path');
const API_DIR = path.join(__dirname, '..');                 // e-loyalty-api
require(path.join(API_DIR, 'node_modules', 'dotenv')).config({ path: path.join(API_DIR, '.env') });
const fetch = require(path.join(API_DIR, 'node_modules', 'node-fetch'));
const jwt = require(path.join(API_DIR, 'node_modules', 'jsonwebtoken'));
require(path.join(API_DIR, 'v1', 'config', 'connect'));
const PROFILE = require(path.join(API_DIR, 'v1', 'model', 'profile'));
const COUPON = require(path.join(API_DIR, 'v1', 'model', 'coupon'));
const COUPON_ITEM = require(path.join(API_DIR, 'v1', 'model', 'coupon_item'));
const COUPON_REDEEM = require(path.join(API_DIR, 'v1', 'model', 'coupon_redeem'));
const { auth_jpoint, check_by_phone_number, register_jpoint } = require(path.join(API_DIR, 'v1', 'service', 'jpoint'));

// keep the test output clean: silence the vendor service's chatty console.log,
// print only our own report lines.
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
console.log = () => {};

const API = 'http://127.0.0.1:4501';
const STUB = process.env.JPOINT_URL;
const PHONE = '0990001234';
const IDCARD = '1000000000001';
const CODE = 'JPTEST-REDEEM-COUPON';
const ITEMCODE = 'JPTEST-REDEEM-ITEM-1';
const COST = 300;

const pointOf = (m) => { const c = ((m && m.credits) || []).find(x => x.creditType === 'POINT'); return c ? c.creditAmount : null; };

async function cleanup() {
  const oldC = await COUPON.findOne({ where: { COUPON_CODE: CODE } });
  if (oldC) { await COUPON_REDEEM.destroy({ where: { COUPON_ID: oldC.COUPON_ID } }); await COUPON_ITEM.destroy({ where: { COUPON_ID: oldC.COUPON_ID } }); await oldC.destroy(); }
  await PROFILE.destroy({ where: { MOBILE_NO: PHONE } });
}

async function scenario(startPoints, label) {
  await cleanup();
  const auth = await auth_jpoint();
  const tok = auth.data.authToken;
  const reg = await register_jpoint(tok, 'ZZZTEST', 'REDEEM', 'male', '1990-01-01', 'jptest@test.local', 'idcard', IDCARD, '', PHONE, '');
  const memberCode = reg.memberCode || reg.accountNumber;
  await fetch(`${STUB}/test/set-balance`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ telephone: PHONE, amount: startPoints }) });

  const profile = await PROFILE.create({ MEMBER_ID: memberCode, MOBILE_NO: PHONE, FIRST_NAME: 'ZZZTEST', LAST_NAME: 'REDEEM', ID_TYPE: 'idcard', ID_CARD: IDCARD, CONNECT_JPOINT: true, PROFILE_REF_CODE: 'JPTESTRC' });
  const coupon = await COUPON.create({ COUPON_CODE: CODE, COUPON_NAME_TH: 'ZZZ TEST J Point Redeem', COUPON_CATAGORY: 2, COUPON_TYPE: '1', COUPON_USE_POINT: COST, COUPON_END_DATE: '2030-12-31', COUPON_STATUS: 'Published' });
  await COUPON_ITEM.create({ COUPON_ID: coupon.COUPON_ID, COUPON_CODE: ITEMCODE, PROFILE_ID: null, STATUS_USED: null });
  const token = jwt.sign({ sub: String(profile.PROFILE_ID) }, process.env.JWT_TOKEN, { expiresIn: 3600 });

  const before = pointOf(await check_by_phone_number(tok, PHONE));
  const r = await fetch(`${API}/api/v1/coupon/redeem`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ id: coupon.COUPON_ID, type: 'main' }) });
  const body = await r.json();
  const after = pointOf(await check_by_phone_number(tok, PHONE));
  const item = await COUPON_ITEM.findOne({ where: { COUPON_ID: coupon.COUPON_ID } });
  const redeemRow = await COUPON_REDEEM.findOne({ where: { COUPON_ID: coupon.COUPON_ID } });

  const reserved = !!(item && item.PROFILE_ID);
  const hasRedeem = !!redeemRow;
  const enough = startPoints >= COST;

  out('');
  out(`── ${label} : เริ่ม ${startPoints} แต้ม, คูปองใช้ ${COST} แต้ม ──`);
  out(`   ผลลัพธ์ API : status=${body.status}  code=${body.status_code}  msg="${body.message || ''}"`);
  out(`   แต้ม        : ${before} -> ${after}`);
  out(`   คูปองถูกจอง : ${reserved}     COUPON_REDEEM ค้าง : ${hasRedeem}`);

  let ok;
  if (enough) {
    ok = body.status === true && after === before - COST && reserved && hasRedeem;
    out(`   คาดหวัง     : สำเร็จ ตัด ${COST} แต้ม จอง+บันทึก  =>  ${ok ? 'PASS ✅' : 'FAIL ❌'}`);
  } else {
    const clean = body.status !== true && after === before && !reserved && !hasRedeem;
    out(`   คาดหวัง     : ปฏิเสธ แต้มคงเดิม ไม่จอง ไม่มี redeem row  =>  ${clean ? 'PASS ✅' : 'FAIL ❌'}`);
    if (reserved || hasRedeem) out('   >>> DANGLING! คูปอง/redeem ค้างทั้งที่ไม่ได้ตัดแต้ม <<<');
    ok = clean;
  }
  await cleanup();
  return ok;
}

(async () => {
  try {
    out('================ J POINT REDEEM TEST ================');
    const a = await scenario(5, 'เคส A  แต้มไม่พอ');
    const b = await scenario(1000, 'เคส B  แต้มพอ');
    out('\n==================== สรุป : ' + (a && b ? 'ALL PASS ✅' : 'FAIL ❌ (ดูด้านบน)') + ' ====================');
    process.exit(a && b ? 0 : 1);
  } catch (e) {
    out('\n=== ERROR ===');
    out(e && e.stack ? e.stack : String(e));
    process.exit(1);
  }
})();
