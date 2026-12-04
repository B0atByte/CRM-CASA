# Casa Lapin e-Loyalty — README สำหรับ Agent / ผู้รับช่วงต่อ

> **อ่านไฟล์นี้ก่อนเริ่มทำงาน** เขียนไว้ให้ AI agent หรือคนที่มาทำต่อ เข้าใจระบบและสภาพแวดล้อมที่ตั้งไว้แล้วได้เร็ว
> อัปเดตล่าสุด: 2026-11-27 · โฟลเดอร์: `C:\Users\USER\Desktop\casa lapin crm code`

---

## 0. TL;DR (อ่าน 30 วินาที)
- ระบบสมาชิกสะสมแต้ม **Casa Lapin e-Loyalty** — ลูกค้าใช้ผ่าน LINE, แต้มจริงอยู่ที่ **J Point** ของเครือ Jaymart
- โค้ด = **6 โปรเจกต์** (Node/Express backend + Nuxt2/Vue2 frontend), DB = **PostgreSQL ร่วมกันตัวเดียว**
- พัฒนาโดย **jventures** (gitlab.jventures.co.th) · ผู้ใช้กำลัง**รับช่วงต่อ** · โฟลเดอร์นี้**ไม่ใช่ git repo** (ไม่มี .git)
- บนเครื่องนี้ตั้ง **สภาพแวดล้อมทดสอบ** ไว้แล้ว (Docker DB + ตัวจำลองบริการภายนอก) ใช้ **ข้อมูลทดสอบล้วน ไม่ต่อของจริง**
- มีเอกสาร handover สวยๆ สำหรับคน: เปิด **`casa-eloyalty-handover.html`** (ไฟล์เดียวจบ เปิดในเบราว์เซอร์)

## 1. กฎเหล็ก (ห้ามพลาด) ⛔
1. **ห้ามแตะ production** `https://casa-backoffice.jventures.co.th/` — ระบบจริงของ jventures มีลูกค้าจริง ดูได้ (user login เอง) แต่**ห้ามกดปุ่มที่แก้/ลบข้อมูล**
2. **ห้ามรัน `e-loyalty-schedule`** บนเครื่องนี้ — มีรหัส **SFTP (49.0.126.120) + อีเมล Office365 จริงฝังในโค้ด** จะส่งไฟล์ไปของจริงตอนตี 2
3. **ทุกอย่างต้องเป็นข้อมูลทดสอบ** — ผู้ใช้กำชับว่าห้ามต่อข้อมูลจริง (ดู §5 บริการภายนอกใช้ตัวจำลองทั้งหมด)
4. **ห้าม commit/push** — ไม่ใช่ git repo และมีไฟล์ test (.env, stub) ที่ไม่ควรขึ้น
5. อย่าใส่ secret จริงลงไฟล์ · อย่าดึง PII ลูกค้าจริงเกินจำเป็น (ปิดบังเบอร์/เลขบัตรเสมอ)

## 2. ระบบคืออะไร
ลูกค้า Casa Lapin สมัครสมาชิกผ่าน LINE สะสม/แลกคูปอง แต้มจริงเก็บที่ **J Point** (ระบบแต้มกลางของกลุ่ม Jaymart, Casa Lapin เชื่อมเป็น partner). ทีมการตลาดจัดการคูปอง/คอนเทนต์ผ่านหลังบ้าน. เครื่อง POS ส่งยอดขายเข้ามา. งานกลางคืนสรุปรายงานส่งออก.

## 3. 6 โปรเจกต์
| โฟลเดอร์ | บทบาท | Stack | Port(local) | repo |
|---|---|---|---|---|
| `e-loyalty-web` | เว็บลูกค้า (เปิดใน LINE/LIFF) | Nuxt2/Vue2.6/Vuetify2 + @line/liff | 4502 | e-loyalty/e-loyalty-api |
| `e-loyalty-api` | API ลูกค้า (เชื่อมภายนอกเยอะสุด) | Express4/Sequelize6/pg + node-vault | 4501 | e-loyalty/e-loyalty-api |
| `e-loyalty-backoffice-web` | เว็บหลังบ้าน (พนักงาน) | Nuxt2/Vue2.7/Vuetify2 | 4505 | singer/e-leasing-backend |
| `e-loyalty-backoffice-api` | API หลังบ้าน (มี role/permission) | Express4/Sequelize6/pg + multer | 4503 | singer/e-leasing-backend |
| `e-loyalty-service` | รับยอดขาย POS | Express4/Sequelize6 | 4504 | e-loyalty/e-loyalty-api |
| `e-loyalty-schedule` | งาน cron ตี 2 (⛔ อย่ารัน) | Express+node-cron, mssql, ssh2-sftp, nodemailer | — | jdx/teenoii/schedule-job |

- **ภาษา:** JavaScript ล้วน · **Node 20** ใน prod (เครื่องนี้ Node 24 → Nuxt ต้องใช้ `NODE_OPTIONS=--openssl-legacy-provider`)
- **สถาปัตย์:** router → controller → service → model(Sequelize) · ไม่มี migration (schema จาก `sequelize.sync()` → **sync ไม่แก้/ลบคอลัมน์เดิม** ระวัง schema drift)
- **โค้ดซ้ำข้ามโปรเจกต์:** `jpoint.js`, models หลายตัว (api ↔ service เกือบเหมือนกัน) — แก้ต้องแก้หลายที่

## 4. วิธีรันในเครื่อง (local test env)
ลำดับ: DB → stubs → APIs → webs. ทุกโปรเจกต์ `npm install` แล้ว, มี `.env` (local) แล้ว.

```bash
# 1) DB (Docker) — port 5440 เพราะ 5432/3000 ถูกระบบอื่นในเครื่องใช้
docker start casa-eloyalty-db   # postgres:16, user=casa pass=casa_local db=eloyalty

# 2) ตัวจำลองบริการภายนอก (อยู่ใน e-loyalty-api/) — ต้องรันคู่กับ api
cd e-loyalty-api && node local-jpoint-stub.js      # :4598  J Point จำลอง (แต้มปลอม, persist)
cd e-loyalty-api && node local-consent-stub.js     # :4599  Consent(PDPA)+เช็คพนักงาน จำลอง

# 3) backend
cd e-loyalty-backoffice-api && node index.js        # :4503  (สร้าง admin เริ่มต้นถ้า DB ว่าง)
cd e-loyalty-api && node index.js                   # :4501
cd e-loyalty-service && node index.js               # :4504

# 4) frontend (Nuxt2 ต้องมี NODE_OPTIONS + ส่ง API_URL)
cd e-loyalty-backoffice-web && NODE_OPTIONS=--openssl-legacy-provider API_URL=http://localhost:4503/api/v1 apiUrl=http://localhost:4503/api/v1 APP_ENV=localhost npx nuxt dev --port 4505
cd e-loyalty-web && NODE_OPTIONS=--openssl-legacy-provider API_URL=http://localhost:4501/api/v1 ENV=localhost npx nuxt dev --port 4502
```

> ⚠ API ทุกตัว prefix `/api/v1` — frontend เรียก path ตรง (เช่น `/auth/login`) ดังนั้น `API_URL` ต้องลงท้าย `/api/v1`
> ⚠ member web ต้องใส่ `--hostname 0.0.0.0` ถ้าจะให้ tunnel (LIFF) เข้าถึง
> ⚠ `backoffice-web` sidebar collapse ได้ → หน้าเด้งกลับ /dashboard เป็นระยะ, พิมพ์ URL ตรงมักเด้ง ใช้เมนูนำทาง

**เข้าสู่ระบบหลังบ้าน (local):** `admin` / `55667788` (รหัส seed hardcode ใน `backoffice-api/v1/controller/admin.js`)

### ทดสอบ LINE/LIFF (ของจริงบนมือถือ)
- Cloudflare quick tunnel (Docker) — URL เปลี่ยนทุกครั้งที่เปิดใหม่ · network นี้บล็อก QUIC → ต้อง `--protocol http2`
  ```bash
  docker run -d --name casa-tunnel-web cloudflare/cloudflared tunnel --no-autoupdate --protocol http2 --url http://host.docker.internal:4502
  docker run -d --name casa-tunnel-api cloudflare/cloudflared tunnel --no-autoupdate --protocol http2 --url http://host.docker.internal:4501
  ```
- LINE channel ทดสอบ (ของ user): provider **CasaLapinTestMember** → channel **casaTest** → LIFF **`2010301476-UwkrSHNg`**
- หลังเปิด tunnel: แก้ Endpoint URL ของ LIFF เป็น web-tunnel ใหม่ + รัน member web ด้วย `LINE_LIFF_ID=2010301476-UwkrSHNg` + `API_URL=<api-tunnel>/api/v1`
- OTP ส่ง SMS ไม่ได้ → อ่านรหัสจาก DB: `SELECT "VERIFY_CODE","REF_CODE" FROM "SMS_VERIFY" WHERE "REF_CODE"='<ref>'`

## 5. บริการภายนอก — ของจริง vs ตัวจำลอง (บนเครื่องนี้)
| บริการ | env | สถานะในเครื่อง |
|---|---|---|
| **J Point** (แต้ม) | JPOINT_URL, JPOINT_CLIENT_ID/SECRET, JPOINT_PARTNER_CODE | 🟡 **จำลอง** `local-jpoint-stub.js` :4598 (แต้มปลอม เริ่ม 500, ตัดแต้มได้จริงในตัวจำลอง, persist `local-jpoint-stub.members.json`) |
| **Consent (PDPA)** | CONSENT_HOLDING, CONSENT_URL, CONSENT_API_KEY | 🟡 **จำลอง** `local-consent-stub.js` :4599 (ข้อตกลงทดสอบ, จำการ accept) |
| **เช็คพนักงาน Jaymart** | CARD_URL, CARD_SECRET | 🟡 **จำลอง** (route `/card/employee-check` ใน 4599, คืน is_employee:false) |
| **SMS (OTP)** | SMS_URL, SMS_USER/PASS/FROM/SERVID | 🔴 ไม่ตั้ง → อ่าน OTP จาก DB แทน |
| **Vault** (secret prod) | VAULT_ADDR, VAULT_TOKEN | 🔴 ไม่ใช้ (ENVIRONMENT=localhost ข้าม Vault) |
| **ตรวจใบเสร็จ** | SERVICE_URL | 🔴 ไม่ตั้ง |
| **Centralized Log** | CENTRALIZE_LOG_URL | 🔴 ไม่ตั้ง |
| **SFTP + SMTP** | (hardcode ในโค้ด schedule) | ⛔ อย่ารัน schedule |
| **SQL Server** (POS source) | (ใน schedule/cron-jobs.js) | ⛔ |

> **J Point คือตัวที่แยกออกจาก jventures ไม่ได้ง่ายๆ** — เป็นระบบแต้มเฉพาะของเครือ Jaymart ไม่มีขายข้างนอก ถ้าจะเลิกพึ่งเครือต้องสร้างระบบแต้มใหม่เอง (งานใหญ่) ที่เหลือจัดหาเองได้

## 6. การเปลี่ยนแปลงที่ทำบนเครื่องนี้ (แยกจากโค้ดเดิม)
สิ่งเหล่านี้**เพิ่มเพื่อให้รันทดสอบได้** ไม่ใช่โค้ดดั้งเดิมของ jventures:
- ไฟล์ `.env` (local) ในทุก backend — ไม่มี secret จริง, DB ชี้ 127.0.0.1:5440
- `e-loyalty-api/local-jpoint-stub.js`, `e-loyalty-api/local-consent-stub.js` — ตัวจำลอง (ห้ามขึ้น prod)
- **แก้โค้ด 1 จุด:** `e-loyalty-api/v1/index.js` เพิ่ม `router.use("/privilege", auth, require("./router/privilege"))` — เดิมไม่ได้ mount ทั้งที่ frontend เรียก (บั๊ก ควร merge เข้า prod)
- **ข้อมูล seed ใน DB ทดสอบ:** COUPON_CATEGORY (1=ฟรี/2=J Point), CONSENT rows, เพิ่มคอลัมน์ PROFILE.SHOP_ID+CONNECT_JPOINT (ดู §7), คูปอง/แบนเนอร์/บทความทดสอบ, สมาชิก mock ~60, สาขา mock 8, POS/redeem mock
- `casa-eloyalty-handover.html` (เอกสารสำหรับคน)

## 7. บั๊ก / หนี้ทางเทคนิค ที่พบ (ควรยืนยันกับ jventures ว่าตั้งใจ/บั๊ก)
- **Schema drift:** model `PROFILE` ของ api ≠ backoffice-api (backoffice สร้างก่อนโดยไม่มี `SHOP_ID`,`CONNECT_JPOINT`) → register พัง "column SHOP_ID does not exist". แก้ชั่วคราวด้วย addColumn ใน DB ทดสอบ
- **OTP:** `verify_otp` query มี key `VERIFY_CODE` ซ้ำ → ตรวจแค่ ref+รหัส ไม่เช็คเบอร์ · ไม่มี rate limit
- **POS นับยอดซ้ำ** เมื่อ qty>1 (แตกหลายแถวแต่ละแถวเก็บ TotalSale เต็ม) · **ทิ้งบิลที่ไม่ใช่สมาชิก**
- **แบนเนอร์** ไม่บันทึกชื่อ TH/EN ลง DB
- `am_to_pm_deal` แจกคูปอง **COUPON_ID=46 hardcode**
- โค้ด comment ทิ้งเยอะ · ไม่มี migration · Nuxt2/Vue2 **EOL**

## 8. ช่องโหว่ความปลอดภัย (ตรวจจากโค้ด — ยังไม่แก้ ตามที่ user สั่งให้รอ)
- 🔴 **High** Path traversal: `backoffice-api public.js` `GET /public/:path/:name` ไม่กรอง `../` → อ่านไฟล์ server ได้โดยไม่ login (ยืนยันแล้ว)
- 🔴 **High** OTP เดาได้ไม่จำกัด + ไม่ผูกเบอร์ (ดู §7)
- 🔴 **High** login ใช้ `jwt.decode()` กับ LINE token โดยไม่ตรวจลายเซ็น → ปลอม token ได้
- 🟠 **Med** JWT secret ตายตัว `"secretkey"` ใน `backoffice-api/middleware/permission.js` · อัปโหลดใช้ originalname ตรงๆ · ไม่มี rate limit ทั้งระบบ
- 🟡 **Low** admin เริ่มต้น hardcode, CORS `*`, รหัส SFTP/SMTP ในโค้ด

## 9. ฐานข้อมูล (22 ตาราง, PostgreSQL)
`ADMIN, ADMIN_ACCESS, BANNER, BLOG, CARD, CARD_ITEM, CASA_POS, CONSENT, COUPON, COUPON_CATEGORY, COUPON_ITEM, COUPON_REDEEM, COUPON_USAGE, NEW_PROMOTION, OTP, PRIVILEGE, PROFILE, PROFILE_ACCOUNT, REDEEM, SECTION, SHOP, SMS_VERIFY`
- หลัก: `PROFILE`(สมาชิก) + `PROFILE_ACCOUNT`(ผูก LINE UID) · `COUPON`+`COUPON_ITEM`(โค้ดรายใบ ผูก PROFILE เมื่อแลก) · `CASA_POS`(ยอดขาย) · `SHOP`(สาขา) · `SMS_VERIFY`(OTP)
- GENDER = `"Male"`/`"Female"` · COUPON_CATAGORY 1=ฟรี 2=ใช้แต้ม · Dashboard group by GENDER / BIRTHDATE(อายุ) / SHOP_ID

## 10. Production (ของจริง — อ้างอิงเท่านั้น)
- หลังบ้านจริง: `https://casa-backoffice.jventures.co.th/` (= โค้ด backoffice-web ชุดนี้เป๊ะ) — host บนโดเมน **jventures** (infra ยังอยู่ฝั่งเขา)
- ข้อมูลจริงผูกเครือ Jaymart แน่น: บัตรพนักงาน Jaymart ~2,800 ใบ (CARD_ID 3,6), คูปอง 55 รายการ (ฟรี+J Point), partner Sea Thailand
- **ประเด็นสำหรับแผนแยกตัว:** ต้องเคลียร์สิทธิ์เป็นเจ้าของ+export ข้อมูลลูกค้า, ย้าย domain/hosting/DB, และตัดสินใจเรื่อง J Point (ยังใช้ผ่าน partner หรือสร้างระบบแต้มใหม่)

## 10b. service ที่ต้องเตรียม ถ้าจะรันระบบเอง

**ของเครือ Jaymart — แทนไม่ได้**
1. **J Point** (ระบบแต้ม) — ถ้าเลิกใช้ต้องสร้างระบบแต้มเองใหม่
2. **เช็กพนักงาน Jaymart** — ออกจากเครือแล้วไม่ต้องใช้

**ยืมของเครือ แต่ทำเองได้**
3. **ระบบยินยอม PDPA**
4. **Vault** (ตู้เก็บรหัสลับ) — ฟรี

**หาเอง/ทำเองได้ ไม่เกี่ยว Jaymart**
5. **SMS** ส่ง OTP
6. **อีเมล**
7. **SFTP** (ฝากไฟล์)
8. **เก็บ log**
9. **ฐานข้อมูล** — มีอยู่แล้ว
10. **รับยอดขาย POS**

> ตัวที่ติดจริงมีแค่ **J Point** ที่เหลือจัดการเองได้หมด

## 11. ที่มาของบริบทเพิ่มเติม
- เอกสาร handover (คน): `casa-eloyalty-handover.html`
- memory ของ harness (รายละเอียดสิ่งที่ตั้งไว้): `~/.claude/projects/C--Users-USER-Desktop-casa-lapin-crm-code/memory/` — ไฟล์ `casa-eloyalty-local-run.md`
- โฟลเดอร์ `.kiro/`, `.aidlc/` ใน e-loyalty-api = ร่องรอยงาน reverse-engineer เดิม (ว่างเปล่า)

## 12. งานต่อที่ค้างอยู่ (ถ้า user สั่ง)
- [ ] อุดช่องโหว่ High 3 ข้อ (รอ user สั่ง — ยังไม่แตะ)
- [ ] แผนแยกจาก jventures (J Point, domain, data ownership)
- [ ] migration + backup ก่อนแตะ schema จริง
- [ ] คลิปสอนงาน OpenFilm (มี prompt+สคริปต์ 7 ฉากแล้ว, เสียง Chakrit) — ยังไม่ได้สร้าง
