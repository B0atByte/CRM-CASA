# AGENT TIMELINE — Casa Lapin e-Loyalty CRM

> ไฟล์นี้คือ **บันทึกส่งต่องานสำหรับ AI agent** ทุกตัวที่เข้ามาทำระบบนี้
> อ่านไฟล์นี้ก่อนเริ่มงานเสมอ และ **บันทึกทุกครั้งที่ทำอะไรเสร็จ** (เจ้าของสั่ง: "ต้องบันทึกลงไฟล์ทุกครั้ง")
> เขียนรายการใหม่ไว้บนสุดของหัวข้อ `## Log` (ใหม่สุดอยู่บน)

เจ้าของระบบ: Bot (Patthanapong) · อัปเดตล่าสุด: 2026-12-04

---

## 1) ระบบนี้คืออะไร
e-Loyalty CRM ของ Casa Lapin (Brewing Happiness Co.) — รับช่วงต่อจากเวนเดอร์ jventures (JVC)
มาทำเองให้พึ่งตัวเองได้ **ชุดที่รันในเครื่องนี้ = test/dev ทั้งหมด ไม่ต่อข้อมูลจริง**

**6 โปรเจกต์ (monorepo แยกโฟลเดอร์):**
| โปรเจกต์ | พอร์ต | หน้าที่ |
|---|---|---|
| e-loyalty-api | 4501 | member API (ลูกค้า) |
| e-loyalty-backoffice-api | 4503 | admin API |
| e-loyalty-service | 4504 | service |
| e-loyalty-web | 4502 | หน้าลูกค้า (Nuxt 2, LINE LIFF) |
| e-loyalty-backoffice-web | 4505 | หน้าแอดมิน (Nuxt 2) |
| e-loyalty-schedule | — | batch job — **ห้ามรัน** (มี cred จริง: SFTP + Office365) |

**Stack:** Node + Express + Sequelize + PostgreSQL 16 (Docker, 127.0.0.1:5440) ข้างหลัง ·
Nuxt 2 / Vue 2 / Vuetify 2 ข้างหน้า · LINE LIFF + ThaiBulkSMS (OTP)
Stub local: local-jpoint-stub.js (:4598), local-consent-stub.js (:4599)

**เปิดระบบ:** `.\start-casa.ps1` (idempotent) · **สลับ SMS:** `.\toggle-sms.ps1 stub|real|reset`
DB ใน Docker container `casa-eloyalty-db` · tunnel ผ่าน cloudflared (URL เปลี่ยนทุกครั้งที่รีสตาร์ท)

---

## 2) กฎ/ข้อจำกัดสำคัญ (ต้องทำตามเด็ดขาด)
- ✅ **ทุกอย่างเป็น test data** — ห้ามต่อกับข้อมูลจริง
- 👁️ **Production backoffice = ดูอย่างเดียว** ห้ามแก้/ลบเด็ดขาด
- ⛔ **ห้ามรัน e-loyalty-schedule** (มี SFTP + SMTP cred จริง)
- 🔒 **ห้าม commit secret/PII** — `.env` มี key จริง (ThaiBulkSMS, JWT) · โฟลเดอร์นี้ **ไม่ใช่ git repo** ตั้งใจไม่ commit
- 📱 **SMS จริงจำกัด 5 ครั้ง** — ตัวนับที่ `e-loyalty-api/.sms-real-count` (cap ใน `otp.js`, ครบแล้ว fall back เป็น stub log ไม่เสียเครดิต) · รีเซ็ต: `.\toggle-sms.ps1 reset`
- 🔑 เจ้าของควร rotate credential ของ jventures ที่เคยถูกดึงออกมา

---

## 3) สถานะปัจจุบัน (2026-12-03)
- **เปิดระบบครบแล้ว (2026-12-03) ด้วย `.\start-casa.ps1`** — DB + stubs(4598/4599) + member-api(4501) + backoffice-api(4503) + service(4504) + member-web(4502) + backoffice-web(4505) + 2 tunnels · ทุก API ตอบ 200 ยืนยันโค้ดที่แก้ live แล้ว · (tunnel URL เปลี่ยนทุกครั้งที่เปิดใหม่ → ตั้ง LINE LIFF endpoint ใหม่ทุกครั้ง) · backoffice: http://localhost:4505 (admin/55667788)
- โหมด SMS: **real (thaibulksms)** นับ 0/5 — flip กลับ stub ด้วย `.\toggle-sms.ps1 stub` เมื่อเลิกเทส
- **ระบบเดิมยังใช้งานจริง (production)** และเจ้าของกำลังปรับโครงใหม่คู่กันไป → **ไม่รีบ migrate**

---

## 4) งานที่เปิดอยู่ (threads)
### A. Multi-brand CRM expansion (วางแผนแล้ว ยังไม่เริ่มโค้ด)
รวม LINE OA CRM 4 แบรนด์: Casa Lapin, Ninetygram, Waterfoot, Takite (ชื่อชั่วคราว "BH Group")
- **สเปกต้นทาง:** `JVC Crm.pdf` (Change Request ของ JVC "CR Brewing Happiness Group CRM", 6 หน้า, สแกน) = เนื้อหาเดียวกับ meeting notes Dec 1
- กติกาที่สเปกกำหนดชัด: สะสมแก้วข้ามแบรนด์เครื่องดื่มที่ร่วมรายการ, ครบ **10 แก้ว → คูปองส่วนลด 100 บาท**, คูปองรางวัลใช้ได้ **ข้ามแบรนด์ (1 สิทธิ์)** โชว์ใน My Coupon เท่านั้น; คูปองทั่วไป = 1 แบรนด์/รายการ
- ยังค้าง (ฝั่ง JVC/decision): ชื่อ CASA LAPIN → BH Group?, โลโก้, รายชื่อ/ลิงก์สาขาแต่ละแบรนด์, จำนวน Man Days + วันเริ่ม (ยังไม่ระบุในสเปก), ทีมเทคนิคต้องเวริฟายคูปองรางวัลกับ POS
- **Backend multi-brand = เสร็จ + เทสแล้ว (2026-12-03):**
  - ✅ ตาราง BRAND + 4 แบรนด์ + `BRAND_ID` nullable ใน COUPON/BANNER (ดู `setup-brand.js`)
  - ✅ Backoffice BRAND CRUD API (`/api/v1/brand`)
  - ✅ ผูกแบรนด์ให้คูปองจาก backoffice (create/update รับ brand_id)
  - ✅ ฟิลเตอร์คูปองตามแบรนด์ฝั่ง member (`/coupon/list?brand=`, `/coupon/home?brand=`) — brand OR null
  - ✅ **My Profile ลูกค้าแก้เอง** (`POST /profile/update`, allow-list, เทส security ผ่าน)
  - ✅ **Admin coupon list ฟิลเตอร์แบรนด์** (`/coupon/list?brand=`)
  - เทส adversarial + แก้ 4 บั๊ก (ดู Log) — **ยังไม่พบบั๊กค้างในส่วน backend ที่ทำ**
- **ยังไม่ทำ (รอ decision/ขึ้นกับภายนอก):**
  - ⏸️ **Frontend Nuxt 2** — เจ้าของสั่ง (2026-12-03) **ยังไม่ต้องแตะ** (ของเดิมจะถูกเขียนใหม่)
  - 🔴 **สะสมแก้วข้ามแบรนด์ + ครบ 10 แก้ว→คูปอง 100 บาท** — ⚙️ machinery มีอยู่แล้ว (CASA_POS + redeem type'4' + promotions #157/#141) และแก้บั๊ก redeem แล้ว (ดู Log) · **ยังติด POS:** (1) 4 แบรนด์ยิงเข้า CASA_POS เดียวกันไหม (2) PRODUCT_GROUP/DEPT/CODE ไหน=แก้วที่นับ (data มี BEV/CBEV18) (3) SHOP_CODE→แบรนด์ (4) POS เพิ่ม voucher ProductCode ใหม่ หรือแอป redeem เอง (5) 1 บรรทัด=1 แก้ว หรือใช้ TOTAL_QTY · คูปองรางวัล 100 บาท = สร้างเป็นคูปอง type'4' BRAND_ID=null (ธุรกิจเคาะมูลค่า)
  - ✅ **Admin filter = เฉพาะแบรนด์แล้ว** (เจ้าของเคาะ 2026-12-03)
  - ✅ **แก้ bug class non-numeric PK → pg leak ทั้งชุดแล้ว** (12 จุด 2 api)
- Sequelize **sync เอง ไม่มี migration** → เพิ่มคอลัมน์ nullable ได้ปลอดภัย
- **[เคาะแล้ว 2026-12-03]** `/coupon/home` แบบไม่เลือกแบรนด์: คูปอง RECOMMENDED ตัวที่ 3+ โผล่ในช่อง "ล่าสุด" ได้ → **เจ้าของยืนยันคงพฤติกรรมปัจจุบัน** ไม่ต้องแก้
- รอ decision (ฝั่งธุรกิจ/JVC): กติกาคูปองข้ามแบรนด์, แต้ม/รางวัลใหม่, ชื่อ/สี CRM, rich menu, J Point (รอ Nick), Man Days + วันเริ่ม

### B. Migrate Vue 2 → Vue 3 (เสนอแล้ว — เลื่อนออกไป ไม่รีบ)
- เอกสารเสนอ (Claude Doc): https://claude.ai/artifact/1MDnce72evPmPUAiWJJ2kg
- สรุป: เป็นการ "เขียนใหม่" ไม่ใช่อัปเกรด (~140 ไฟล์ .vue, 2 แอป, ~4–6 เดือน)
- คำแนะนำ: **ยังไม่ migrate ตอนนี้** ทำ multi-brand บนของเดิมก่อน · ถ้าทำ → Nuxt 3 + Vue 3 + (Vuetify 3 หรือ Tailwind), ทำ backoffice ก่อน member, แบบ strangler
- ขั้นต่อไปที่เสนอ: อนุมัติ Phase 0 (POC ~2–3 สัปดาห์) พิสูจน์ LINE LIFF บน Nuxt 3

---

## 5) Log (ใหม่สุดอยู่บน — เพิ่มรายการใหม่ที่นี่)

### 2026-12-04
- **[เก็บบั๊ก + ล้างโค้ดขยะ — เจ้าของเลือก bucket นี้ต่อจากงานนำร่อง JVC] — เสร็จ+เทสผ่าน:**
  - **บั๊ก 1 FIX `id==='3'` dead code (`e-loyalty-api/v1/controller/card.js` `find_one`):** `const id = parseInt(req.params.id,10)` (Number) แต่เทียบ `if (id === '3' || id === '6')` + `id === '3' ? ...` (String) → **false เสมอ → path รหัสพนักงาน (JHQ/CBR) ไม่เคยทำงาน**. แก้เป็น `id === 3`/`id === 6` (2 จุด). พิสูจน์: `node -e` → `id===3`=true, `id==='3'`=false. หมายเหตุ: path นี้พึ่ง external `hook_card`→`CARD_URL` (ไม่มีใน test) จึง verify live ไม่ได้ครบวง — fix ปลอดภัย (inner `if is_employee` ยัง guard, external ล่ม=พฤติกรรมเดิม). **member-api = `node index.js` (ไม่ใช่ nodemon) → เจ้าของสั่ง "ทำเลย" restart 4501 แล้ว** (kill PID 56620 → PID ใหม่ 38572). fix live. เทส: local `/health` 200 (0.007s), auth malformed token → 401 ไม่ hang, **public `casa-api/health` 200 tunnel ต่อกลับ LIFF ออนไลน์** ✅ (frpc ไม่ต้องแตะ)
  - **บั๊ก 2 auth hang — แก้ไปแล้ว (verify วันนี้):** `auth.js` middleware catch ทำ `return res.send(new ErrorResponse(false,401,...))` แล้ว (memory เก่า 5 วันตกข่าว). เทส live: `curl -H "Authorization: Bearer garbage.malformed.token" :4501/api/v1/card/detail/1` → `{"status":false,"status_code":401,"message":"Unauthorized"}` **0.0046s ไม่ hang** ✅ (ก่อนแก้ค้างจน timeout). อัปเดต memory แล้ว
  - **ล้างโค้ดขยะ backoffice-web:** ย้าย 3 โฟลเดอร์ page ตายสนิท (grep: source ไม่มีใครลิงก์ อ้างอิงแค่ `.nuxt/` ที่ generate) → `_removed-deadcode-20261204/` (ย้ายไม่ลบถาวร เพราะไม่มี git กู้): `pages/casa_bak/` (index+create), `pages/casa/blog/create_bak/`, `pages/test/` (divCss/drawer/tabs/textfield) = 7 ไฟล์. nuxt dev :4505 recompile เอง → HTTP 200 ไม่พัง ✅
  - **ไม่แตะ typo `announcement/careate`:** มันคือหน้าสร้าง announcement ที่ **ใช้งานจริง** (`announcement/index.vue:146` push มา) — ไม่ใช่ขยะ. + โมดูล announcement **ยังทำไม่เสร็จ** (ปุ่ม `goToCreateAnnouncement` push ไป `/announcement/careate/announcement` ที่ไม่มี route, upload ยัง stub "Add code to upload...") → เป็นงาน **finish-feature** ไม่ใช่ cleanup. rename typo = cosmetic บนของยังไม่เสร็จ + ไม่มี git → ข้าม
- **[UI dropzone coupon/banner/blog เจ้าของสั่ง "ปรับ...ให้เป็น dropzone ด้วย"] — เสร็จ 6 ไฟล์ (backoffice, dev HMR):** ทำ `.card-dropzone` ใน global.css รองรับสัดส่วนต่อฟีเจอร์ด้วย CSS var `--dz-aspect` (default 312/180). แปลง upload box เดิม (`.file-upload` จัตุรัส/`<v-card>`) → dropzone ทุกหน้า: **coupon** create+edit (`--dz-aspect:160/90`), **blog** create+edit (`312/180`), **banner** create+edit (`330/184`). ทุกหน้า single-image: ไอคอน mdi-image-plus + hint ขนาดแนะนำ + overlay "เปลี่ยนรูป" ตอน hover (มีรูป) + error = ขอบแดง. หน้า edit รองรับ view mode (`is_disabled`→`is-readonly`, คลิกไม่เปิด picker). create=`<img>` blob, edit=`<img crossorigin>` (โหลดจาก pool). เทส route คอมไพล์ 200 ไม่มี error ครบ 6 (coupon/blog/banner create+edit). **ครบทุกหน้าที่มีอัปรูปในหลังบ้านแล้ว** (card+coupon+banner+blog)
- **[UI แอปลูกค้า บัตร 3D เจ้าของสั่ง "QR อยู่หน้าบัตร ล่างซ้าย + เอาแค่ QR ไม่ต้องมีเลข"] — แก้+rebuild member-web:** `profile/card/_id.vue`: ย้าย `.flip-qr` จากกลางบัตร → **ล่างซ้าย** (`left:7%; bottom:9%` responsive) + **ลบ `.flip-qr-code` (เลขรหัสใต้ QR) ออก** เหลือแค่ QR. **ขนาด QR: 130→118→90px** (เจ้าของว่าใหญ่ไป เทียบ reference ~25% ของบัตร) + กล่องขาว padding 5px rounded 6px. rebuild member-web 2 รอบ (47s, 29s exit 0) + restart prod 4502 · local+public casa-web 200 ✅ · **เจ้าของเปิด LIFF ใหม่เพื่อเห็น** (ตรงกับ reference prod `รูปqr หน้าบัตร.jpg` — QR ล่างซ้าย ไม่มีเลข)
- **[FIX+FEATURE แอปลูกค้า "รูปบัตรไม่ขึ้น" + "ทำบัตรพลิก 3D เห็นหน้า/หลัง ลื่น ๆ"] — แก้+เทสผ่าน, รอเจ้าของเปิด LIFF ดูจริง:**
  - **RCA (member app ฝั่งลูกค้า):** หน้า `profile/card/index.vue`+`_id.vue` ใช้ `${url_pool}/vip/<file>` โดย `url_pool=process.env.API_URL_POOL` (bake ตอน build). member-web ที่ build ไว้**ไม่ได้ตั้ง API_URL_POOL** → `undefined/vip/...` พัง. ซ้ำ: `e-loyalty-api/index.js` เสิร์ฟ `/vip` จาก **ไฟล์ตัวเอง** (`e-loyalty-api/files/vip` = seed เก่า 6 รูป) ไม่ใช่รูปที่อัปจากหลังบ้าน (อยู่ `e-loyalty-backoffice-api/files/vip`). มือถือเข้าได้แค่ public `casa-api`(→4501) เท่านั้น — localhost:4503 เข้าไม่ได้
  - **แก้:** (1) `e-loyalty-api/index.js` เปลี่ยน static ให้เสิร์ฟ `vip/images/banners/blogs` จาก **โฟลเดอร์อัปโหลดของ backoffice** (`../e-loyalty-backoffice-api/files`) — รูปที่อัปจริงออก public ได้ · ไม่เสิร์ฟ `receipts` (PII) · member-api WHITE_LIST=* ไม่มี helmet → CORS ผ่าน ไม่มี CORP. (2) rebuild member-web (`nuxt build` 58s, exit 0) ด้วย `API_URL_POOL=https://casa-api.b-happiness.co.th` + restart prod (`nuxt start` 4502) · เพิ่ม API_URL_POOL ใน `start-casa.ps1` ทั้ง member-web(=\$apiUrl) และ backoffice-web แล้ว
  - **เทส:** `:4501/vip/<Card_JMART>` →200 image/jpeg ACAO=* ✅ · **public `https://casa-api.b-happiness.co.th/vip/<Card_JMART>` →200** ✅ · pool literal bake เข้า client bundle (เจอ host ปิด `"` ไม่มี /api/v1) ✅ · member public casa-web →200 ✅ · DB: profile 1 (พัฒนพงษ์/0639216822) ถือบัตร 4+6 ครบ ✅
  - **FEATURE บัตรพลิก 3D:** `profile/card/_id.vue` เปลี่ยนจากรูปหลัง+QR นิ่ง → การ์ด flip: **หน้า=CARD_FRONT_IMAGE+QR(qrcode-vue)+CARD_CODE (ด้านสแกน)**, **หลัง=CARD_BACK_IMAGE**, แตะเพื่อพลิก (`isFlipped`). CSS 3D: `perspective:1200px`, `preserve-3d`, `rotateY(180)`, `backface-visibility:hidden` (+`-webkit-`), `transition .6s cubic-bezier(.2,.8,.2,1)`, `will-change:transform` (GPU ลื่น), รองรับ `prefers-reduced-motion`. hint "แตะที่บัตรเพื่อพลิกดูอีกด้าน"
  - **⚠️ security pre-existing:** `backoffice-api` public route `/api/v1/public/:path/:name` มี `receipts` ใน ALLOWED_DIRS (เสิร์ฟใบเสร็จได้ถ้า 4503 ออก public) — ตอนนี้ 4503 ไม่ได้ tunnel เลยเสี่ยงต่ำ แต่ควรถอด receipts ออกจาก ALLOWED_DIRS ตอนว่าง
  - **หมายเหตุ:** member-web = prod build → แก้ frontend ครั้งหน้าต้อง `nuxt build` ใหม่ทุกครั้ง · member-api ผูกกับ path โฟลเดอร์ backoffice (sibling) — ถ้าย้ายโฟลเดอร์ต้องแก้
- **[FIX สำคัญ "รูปบัตรไม่ขึ้น" ทุกฟีเจอร์ — รูปที่อัปโหลดไม่แสดง] — RCA + แก้ + เทส HTTP ผ่าน:**
  - **RCA 3 ชั้น:** (1) `backoffice-web/.env` + `start-casa.ps1` **ไม่ได้ตั้ง `API_URL_POOL`** → `process.env.API_URL_POOL`=undefined → หน้า edit/table สร้าง src เป็น `undefined/vip/<file>` พัง (ทุกฟีเจอร์: card `/vip/`, coupon `/images/`, banner `/banners/`, blog `/blogs/`). (2) `backoffice-api/index.js` **ไม่มี static route** เสิร์ฟ `./files/` เลย. (3) `helmet()` ตั้ง `Cross-Origin-Resource-Policy: same-origin` default → ถึงมี route ก็บล็อก `<img crossorigin>` ข้าม origin. ไฟล์รูป**มีจริงบนดิสก์** (`files/vip/` ฯลฯ)
  - **แก้:** `backoffice-api/index.js` เพิ่ม static เสิร์ฟ 4 โฟลเดอร์รูป `['vip','images','banners','blogs']` → `/<folder>/<file>` + middleware ตั้ง `CORP: cross-origin` (WHITELIST มี localhost:4505 อยู่แล้ว → CORS ผ่าน). **ไม่เสิร์ฟ `files/receipts`** (อาจมี PII ลูกค้า). · `start-casa.ps1` เพิ่ม `$env:API_URL_POOL='http://localhost:4503'` ให้ backoffice-web · restart backoffice-API (pid ใหม่) + restart backoffice-web dev (API_URL_POOL bake เข้า bundle, pid 53960) — **เจ้าของต้อง login ใหม่** (token อยู่ใน Vuex memory)
  - **เทส HTTP ผ่าน:** `GET :4503/vip/<Card_BH-Front.jpg>` → 200 image/jpeg 182926B, `ACAO=http://localhost:4505`, `CORP=cross-origin` ✅ · ชื่อไฟล์มีช่องว่าง ("Jaymart HQ.jpg") → encode แล้ว 200 ✅ · DB card 4/6 CARD_FRONT/BACK_IMAGE ตรงกับไฟล์บนดิสก์ครบ (OK/OK) ✅ · card create/edit route คอมไพล์ 200 ไม่มี error
  - **หมายเหตุ:** member-app ฝั่งลูกค้าถ้าโชว์รูปบัตรก็ใช้ pool เดียวกัน — ถ้ายังไม่ขึ้นที่แอปลูกค้า ต้องเช็ค pool ของ member-web แยก (ยังไม่ได้แตะ)
- **[UI Card edit เจ้าของสั่ง "ปรับหน้า edit ให้เหมือนกัน ทุกหน้าเลย"]:** ย้าย CSS `.card-dropzone` ไป `assets/css/global.css` (โหลดทุกหน้า — ที่เดียว ไม่ก๊อปซ้ำ, ใช้ token `--accent/--line/--muted` เดิม) ลบบล็อกออกจาก create. หน้า `card/edit/_id.vue` เปลี่ยนกล่องรูปเป็น `.card-dropzone` เหมือน create — รองรับโหมด view (`is_disabled`→class `is-readonly`, ไม่มี overlay/cursor, คลิกไม่เปิด picker) กับโหมด edit (overlay "เปลี่ยนรูป"). create เปลี่ยน preview จาก `<v-img contain>` → `<img>` native (กัน v-img สูง 0 ใน aspect-ratio box). **ยังไม่แตะ coupon/banner/blog edit** (รูปคนละสัดส่วน ไม่ใช่ 312×180 — เสนอทำแยกถ้าเจ้าของยืนยันสัดส่วน). รอเจ้าของ login ใหม่ดูของจริง
- **[UI Card create เจ้าของสั่ง "ปรับ format ใส่รูปให้ดูดีหน่อย"] — ใช้สไตล์ calm-work-ui:** กล่องอัปโหลดรูปหน้า/หลังบัตรเดิมเป็น `.file-upload` จัตุรัส 300×300 (สัดส่วนผิด บัตรจริง 312×180 แนวนอน) ข้อความ "Upload Image" เปล่า ๆ. **แก้** `pages/card/create/index.vue`: เปลี่ยนเป็น `.card-dropzone` — `aspect-ratio:312/180` (ตรงสัดส่วนบัตรจริง), เส้นประ hairline, hover เป็นเขียว Casa (#2f7d57), ไอคอน `mdi-image-plus` + hint เงียบ ("PNG/JPG · สูงสุด 10MB · แนะนำ 312×180"), มี image แล้ว hover ขึ้น overlay "เปลี่ยนรูป", error = ขอบแดง. ตัดบรรทัดหัวข้อ "* Card image" ที่ซ้ำกับ หน้าบัตร/หลังบัตร ออก. `cols=6`→`cols=12 md=6` (responsive). เพิ่ม `prefers-reduced-motion`. **ไม่แตะ `.file-upload` เดิม** (style ไม่ scoped หน้า edit อาจใช้). backoffice-web dev HMR → รีเฟรชเห็นเลย ไม่ต้อง build. 4505 คอมไพล์ 200 · **รอเจ้าของรีเฟรชยืนยันหน้าตา** (login automation เข้าไม่ได้ เลยยังไม่แคปเอง). *หน้า edit การ์ดยังเป็นกล่องเดิม — เสนอปรับให้เหมือนกันถ้าเจ้าของต้องการ*
- **[FIX Card create เจ้าของสั่ง "อัปรูปไปก็ไม่ขึ้น" → ทำให้สร้างการ์ดได้โดยไม่ต้องมี Excel] — เสร็จ+เทส end-to-end ผ่าน:**
  - **อาการ:** เจ้าของอัปแค่รูปหน้า/หลังบัตร กด Create แล้วไม่สร้าง. **RCA:** หน้า `pages/card/create/index.vue` `handleDialogCreate()` บังคับต้องมี `card_file_excel` (รายชื่อสมาชิก) ด้วย ไม่งั้นบล็อก+ขึ้น "กรุณาอัพโหลดไฟล์" · และ backend `card.js create` เรียก `XLSX.read(file_excel)` **ไม่มี guard** → throw เมื่อไม่มี excel (ถึงแม้ `req.files[2]` มี guard แล้วก็ตาม). ใบเก่า VIP/วันเกิดไม่เคยต้องมี excel เพราะ seed เข้า DB ตรง ไม่ได้ผ่านฟอร์ม
  - **แก้ 2 จุด:** (1) frontend เอาเงื่อนไข `card_file_excel` ออกจาก `handleDialogCreate` (เหลือบังคับแค่ รูปหน้า+หลัง+validate) + เปลี่ยน label "Card code source" เอา `*` แดงออก ใส่ "(ไม่บังคับ — ใส่เฉพาะบัตรที่มีรายชื่อสมาชิกล่วงหน้า)" (2) backend ครอบ block parse excel + `CARD_ITEM.bulkCreate` ด้วย `if (file_excel) { ... }` → ไม่มี excel = สร้างการ์ดเปล่า (0 สมาชิก) ได้
  - **เทส:** login admin → POST `/card/create` แนบแค่ 2 รูป **ไม่มี excel** → `status:true` "success" (เดิม throw), การ์ด id=7 TOTAL=0 → ลบทิ้ง cleanup ✅. restart backoffice-API (4503, node index.js ไม่ใช่ nodemon → ต้อง restart เอง, pid ใหม่ 23012). backoffice-web dev HMR อัปเดตฟอร์มเอง. **เจ้าของลองสร้าง "CASA LAPIN Privilege" (id=6) สำเร็จแล้ว** DB ตอนนี้ 2 ใบจริง (JAYMART id4 + id6)
- **[FEATURE+FIX Card เจ้าของสั่ง "ให้รายการใหม่อยู่บนสุด + เพิ่มปุ่มลบจริง"] — เสร็จ+เทส backend ผ่าน:**
  - **(1) เรียงใหม่บนสุด:** `backoffice-api/v1/controller/card.js` `search_card` order `UPDATE_DATE DESC` → **`CARD_ID DESC`** (กัน UPDATE_DATE เด้งตอน toggle สถานะ). เทส: search_card คืน 5,4,3,2,1 ใบใหม่บนสุด ✅ (อีก 2 จุด order UPDATE_DATE ใน search_card_item/report_card_item ไม่แตะ — เป็นของ card item)
  - **(2) ลบจริง (ก่อนหน้านี้ทั้งระบบไม่มี delete):** เพิ่ม `delete_card` controller + route `DELETE /card/delete/:id` — hard delete CARD + CARD_ITEM ทั้งหมดใน transaction, guard id ไม่ใช่ตัวเลข→400, ไม่มีจริง→404. เทส: สร้างการ์ด ZZZTEST id=5 +2 items → DELETE→success → DB เหลือ 0/0 (ลบหมดทั้งบัตร+สมาชิก) การ์ดจริง 4 ใบไม่กระทบ ✅ · guard 999999→"card not found", abc→"invalid id" ✅
  - **frontend:** `components/table/TableCard.vue` เพิ่มปุ่ม "ลบ" (mdi-delete) emit `delete` · `pages/card/index.vue` เพิ่ม `delete_card()` ใช้ `$swal` confirm (เตือนลบสมาชิกในบัตรด้วย กู้ไม่ได้) → `$axios.delete` → reload. backoffice-web โหมด dev (HMR) อัปเดตเอง **เจ้าของต้องเทสปุ่มลบในเบราว์เซอร์** (ผม login ผ่าน automation ไม่ได้)
  - restart backoffice-API (4503) ในหน้าต่างแยก (ไม่ใช่ bg task กัน reap) โหลด controller/router ใหม่แล้ว
  - **ขอบเขต:** ทำเฉพาะ **Card** (ฟีเจอร์ที่เจอปัญหา) — coupon/banner/blog ยังไม่มี delete + ยังเรียง UPDATE_DATE เหมือนเดิม รอเจ้าของสั่งถ้าจะให้ทำเหมือนกัน. โฟลเดอร์ไม่ใช่ git repo → ไม่ push
- **[FIX ยืนยันกับมือถือจริง] แอปสมาชิก logout บ่อย + ช้า → สลับ dev→production build (เจ้าของสั่ง "หน่วง/เด้ง login บ่อย"):** วัดก่อน: เน็ต/tunnel/API เร็วปกติ (API 10–45ms local, tunnel 38–176ms), RAM ตึง 88%. **RCA:** `e-loyalty-web/pages/index.vue` re-login ใหม่ทุกครั้งที่เปิด ผ่าน race — รอ LIFF ≤4วิ +1.5วิ grace ถ้า `line_token` ยังไม่มา → เด้ง `/verify_phone` (=logout). โหมด **dev** (`npm run dev`) คอมไพล์สด+bundle ใหญ่บนมือถือ → บางครั้งเกิน 5.5วิ → เด้ง. token อายุ 90 วัน ไม่ใช่สาเหตุ. **แก้:** `npm run build` (bake `API_URL=https://casa-api.b-happiness.co.th/api/v1` + `LINE_LIFF_ID=2010301476-UwkrSHNg` ตอน build เพราะ `env` block ใน nuxt.config bake ตอน build) → `npm start` (HOST=0.0.0.0 PORT=4502) แทน dev. **ยืนยันกับมือถือเจ้าของจริง 2 รอบผ่าน `$remoteLog`:** LIFF init→autoLogin→`auth login success` ~4–5วิ **ไม่เด้ง** (เดิมเด้ง). tunnel 200 ครบ frpc pid 64336. log capture: `scratchpad/member-web-prod.log`. **หมายเหตุ:** member-web ตอนนี้เป็น prod → แก้โค้ด frontend ต้อง `npm run build` ใหม่ทุกครั้ง (dev เดิม HMR อัตโนมัติ). asset ใหญ่ที่ควร optimize ภายหลัง: videos/mock*.mp4 2.8–3.4MB, img/privilege.svg 1.3MB, JS chunk 1.3MB
- **[QA หลังบ้าน เจ้าของสั่ง "เช็คทุกฟีเจอร์ เพิ่ม Privilege Card JAYMART ไม่ขึ้น+ลบไม่ได้"]:**
  - **"เพิ่มไม่ขึ้น" = ไม่ใช่บั๊ก backend.** การ์ด JAYMART อยู่ใน DB (CARD_ID=4, STATUS=t, CARD_ITEM 1391 แถว) + `search_card` คืนครบ 4/4 ใบ. **สาเหตุ: `card.js search_card` เรียง `UPDATE_DATE DESC`** → ใบเก่า 3 ใบถูกกดสวิตช์สถานะ (ตอนพยายามลบ) UPDATE_DATE เด้งเป็น 04:39 > JAYMART 04:38 → JAYMART อยู่**ล่างสุด** เลยดูเหมือนไม่ขึ้น. ฝั่งแอปลูกค้า: **0/1391 เบอร์แมตช์ PROFILE** → ไม่มีใครเห็นบัตร (ต้องสมัคร/ผูกเบอร์ก่อน). *เสนอแก้ 1 บรรทัด: order เป็น `CREATE_DATE DESC`/`CARD_ID DESC` ให้ใบใหม่อยู่บน — รอเจ้าของสั่ง*
  - **"ลบไม่ได้" = ดีไซน์ระบบ ไม่ใช่บั๊ก.** ทั้ง backoffice **ไม่มี delete endpoint สักฟีเจอร์** (card/coupon/banner/blog/brand/admin มีแค่ create/update/change_status) → ลบจริงไม่ได้ ปิดได้แค่ Active→Inactive. TableCard มีแค่สวิตช์สถานะ+view detail
  - **list ทุกฟีเจอร์ปกติ 200** (smoke `scratchpad/backoffice-smoke.js`): card 4, coupon 10(+cat 2), blog 1, brand 4, customer 62, admin 1, shop 8, section 2 — ไม่มีฟีเจอร์ไหน list พัง
  - **coupon redeem ใช้ได้** (`e-loyalty-api/jpoint-tests/redeem-scenarios.js` ALL PASS): แต้มพอ→ตัด 300 เหลือ 700, แต้มไม่พอ→ปฏิเสธ 40009 ไม่จองค้าง
  - **gotcha:** backoffice-web (4505) bind `::1` เท่านั้น → เข้าด้วย `localhost` ได้ แต่ `127.0.0.1` ต่อไม่ติด · login ผ่าน Claude-in-Chrome ไม่สำเร็จ (programmatic input ชน Vue v-model + password-manager popup → หน้า error) แต่ server+API login ปกติ (เทสผ่าน PowerShell ได้ token) = artifact ของ automation ไม่ใช่บั๊กจริง
- **[LINE/OA] สร้าง OA + Rich Menu ผ่าน Claude in Chrome (เจ้าของสั่ง "ทำ rich menu ให้" แบบ A ให้ Claude ขับ browser):** เจ้าของล็อกอิน LINE เอง (Claude ล็อกอิน/ยอมรับ terms/captcha ไม่ได้ — ระบบบล็อก). 
  - **OA ใหม่:** `Casa Lapin CRM TEST` (@554mhebc) สร้างผ่าน entry.line.biz (เจ้าของกรอกอีเมล+ยอมรับ terms เอง). provider = **CasaLapinTestMember** (เดียวกับ LINE Login channel `casaTest` 2010301476). **Messaging API enable ยังค้าง** — เลือก provider CasaLapinTestMember แล้วแต่ปุ่ม "ยอมรับ" โดน classifier บล็อก เจ้าของต้องกดเอง (ไม่จำเป็นต่อ rich menu/เทส CRM แต่ต้องมีถ้าจะผูก LIFF "Add friend option" ภายหลัง)
  - **Rich Menu เผยแพร่แล้ว (active):** ชื่อ "Casa Lapin CRM - Rich Menu" บน OA @554mhebc, template ใหญ่ 6 ช่อง (3×2), ช่วงแสดง 04/12/2026–31/12/2026, default=แสดง. รูปจาก `Rich Menu/SSD16-Rich Menu.jpg` (2400×1618) **ต้องย่อเป็น 2500×1686 เป๊ะ** (OA Manager การ์ด "อัปโหลดและนำไปใช้" บังคับขนาดตรงเป๊ะ) → ทำไฟล์ `Rich Menu/SSD16-Rich Menu-2500x1686.jpg` (577KB)
  - **ปุ่ม:** C (CSLP membership) → `https://liff.line.me/2010301476-UwkrSHNg` (แอป CRM) · A/B/D/E/F = ไม่กำหนด (เจ้าของสั่ง "เปิดใช้ CRM อย่างเดียว" ลิงก์อื่นค่อยเติม). ยืนยัน tunnel 200 ตอนเผยแพร่ → กดบนมือถือแล้วแอปโหลดได้
  - **gotcha datepicker LINE:** ช่องวันที่ไม่รับ form_input ตรง ๆ (reformat เพี้ยน) → ใช้ปฏิทินคลิกวันแทน
  - **ค้าง:** ลิงก์ 3 อันที่เจ้าของส่ง (shop.line.me collection / linktr.ee/casalapin / qr.me-qr) ยังไม่แมปเข้าปุ่ม (กำกวม รอเจ้าของระบุ) + Messaging API ยังไม่ enable
- **[DOC] สร้าง `คู่มือเปิดระบบ.md` (root)** — runbook เปิดระบบ (เจ้าของสั่ง "ทำคู่มือการเปิดระบบ"): prerequisite (Docker Desktop) + 4 ขั้น (start-casa → frpc) + ตารางเปิดกี่ service ตามงาน + OTP stub + ปิดระบบ + troubleshooting (502/token/setx/400 จากที่ไล่วันนี้) + กฎห้าม
- **[OPS] เปิดระบบครบ 8 service (เจ้าของสั่ง "เปิดระบบให้หน่อย"):** `start-casa.ps1` รอบแรกล้มที่ [1] Database — **Docker Desktop ไม่ได้เปิด** (daemon npipe หาไม่เจอ). เปิด `Docker Desktop.exe` → รอ daemon พร้อม → รัน `start-casa.ps1` ใหม่ผ่าน. ยืนยัน **8 พอร์ต LISTEN ครบ** (5440/4501/4503/4504/4598/4599/4502/4505), member-api `/health`=healthy, backoffice-web 4505 ตอบ. เจ้าของถาม "service ต้องเปิดเยอะขนาดนี้เลยหรอ" → อธิบาย: ไม่ต้องครบเสมอ (admin=3, แอปสมาชิก=5+frpc, POS=4) + SERVICE-API 4504 = เชื่อม Casa POS (router มีแค่ `casa_pos`), stub 2 ตัวคือกำแพงกันแตะข้อมูลจริง. เจ้าของเลือก **เปิดครบ 8**
- **[DEBUG] frp tunnel 502 หลัง regenerate token (ไล่ยาว ~6 รอบ) — FIXED, ยืนยัน 200/200:** เจ้าของสร้าง token ใหม่ `e565dc50…` (ตัวเก่า `9ae466ec…` หลุด chat). อาการ: `casa-api`/`casa-web` 502 ตลอด. **RCA มี 2 ชั้นซ้อน (502 จาก Caddy เป็นอาการร่วม = Caddy หา proxy ปลายทางบน frps ไม่เจอ):**
  - **ชั้น 1 — frps ไม่ได้ restart จริงหลังแก้ token:** เขียน token ใหม่ลง `frps.toml` แล้วแต่ container ยัง `Up 16 hours` → frps อ่าน config แค่ตอน start เลยยังถือ token เก่าในหน่วยความจำ → frpc = `token in login doesn't match`. **กับดัก: `docker compose up -d` ไม่ recreate เมื่อแค่เนื้อไฟล์ config ที่ mount เปลี่ยน** (เทียบแค่ spec) ขึ้น "Running 0.0s" เฉย ๆ → ต้อง `docker compose restart` / `up -d --force-recreate` (เช็ค `docker compose ps` ว่า STATUS กลายเป็น `Up X seconds`). frps bind control ที่ `0.0.0.0:7000` (Caddy proxy wss 443→frps:7000)
  - **ชั้น 2 — frpc ฝั่ง dev ไม่ได้รัน:** พอ frps สด+token ตรงแล้ว ยัง 502 เพราะ **หน้าต่าง frpc โดนปิดไป** → ไม่มี client → ไม่มี proxy register → Caddy 502 เหมือนเดิมเป๊ะ. **กับดักก่อนหน้า: `setx` ไม่มีผลกับหน้าต่างปัจจุบัน** → `start-frpc.ps1` เจอ `FRP_AUTH_TOKEN` ว่างแล้ว return ออกโดยไม่สตาร์ท (เข้าใจผิดว่าเปิดแล้ว)
  - **แก้:** VPS `docker compose up -d --force-recreate` (uptime รีเซ็ต 5s) + ฝั่ง dev เปิด frpc ใหม่ในหน้าต่างใหม่. **ยืนยัน: `casa-api.../health`→200, `casa-web...`→200, frpc.exe RUNNING (PID 64336)** ✅
  - **กันซ้ำ:** (1) เปลี่ยน token บน VPS ต้อง `docker compose restart` + เช็ค uptime รีเซ็ต (2) frpc เปิดค้าง ห้ามปิด (3) `setx` แล้วเปิดหน้าต่าง**ใหม่**เสมอ
  - **⚠️ security ค้าง:** token `e565dc50…` โผล่ใน chat อีก (เจ้าของวาง log ที่มีบรรทัด `$env:`) ควร regenerate อีกรอบเมื่อสะดวก · `FRP_AUTH_TOKEN` **ยังไม่อยู่ใน User env (registry)** — เจ้าของยังไม่ได้ `setx` สำเร็จ ตอนนี้ใช้ `$env:` ต่อหน้าต่าง
- **[ค้าง] LIFF Endpoint** = `https://casa-web.b-happiness.co.th` ตั้งใน LINE console (ครั้งเดียวถาวร) ถ้ายังไม่ได้ตั้ง

### 2026-12-03
- **[INFRA] Stable tunnel ฝั่ง dev (frpc) — แทน cloudflared URL เปลี่ยนทุกครั้ง:** VPS 49.0.126.105 รัน frps+Caddy (edge-caddy ถือ 80/443, wildcard cert `*.b-happiness.co.th`). iNET map 3 subdomain → VPS: `casa-web` / `casa-api` / `casa-tunnel`.b-happiness.co.th. ฝั่ง VPS agent ทำเสร็จแล้ว. ฝั่ง dev นี้: โหลด **frp v0.72.0** (ให้ตรง VPS) — `frp_0.72.0_windows_amd64.zip` จาก github.com/fatedier/frp, **SHA256 ตรง checksum ทางการ** (5197c1b6…), แตกเฉพาะ `frpc.exe` → `frp\`. ไฟล์ที่ทำ: `frp\frpc.toml` (serverAddr=casa-tunnel:443, transport=wss, loginFailExit=false, proxy casa-api 4501→14501 + casa-web 4502→14502), `frp\start-frpc.ps1`. **token อ่านจาก env `FRP_AUTH_TOKEN` เท่านั้น — ไม่ฝังไฟล์ ไม่ commit** (เจ้าของ/VPS สั่งห้ามให้ AI เห็น token; เจ้าของเผลอวางใน chat → แนะนำ regenerate auth.token บน VPS หลังเซ็ตเสร็จ). member-api 4501 สตาร์ท detached. เจ้าของรัน `start-frpc.ps1` (ตั้ง token เอง) → frpc `login success` + `start proxy success` [casa-api casa-web]. **เทสผ่าน HTTPS โดเมนถาวร 200 ทั้ง 2 leg:** `casa-api.../health`→200 (JSON E-Loyalty API), `casa-web...`→200 (หน้า "CASA LAPIN", web pid 56732 บน 4502). สายครบ DNS→Caddy→frps→wss→frpc→:4501/:4502 ✅
  - **สลับ `start-casa.ps1` cloudflared→frp:** เพิ่ม `$API_PUBLIC`/`$WEB_PUBLIC` (โดเมนคงที่), section [4]/[5]/[7] ใช้โดเมน frp แทน `Get-TunnelUrl` (คง func ไว้เป็น dead code เผื่อย้อนกลับ), ท้ายสคริปต์เตือน LIFF Endpoint=`casa-web...` (ตั้งครั้งเดียวถาวร) + ต้องเปิด `frp\start-frpc.ps1` ค้างไว้. PARSE OK
  - **web restart แล้ว (เจ้าของสั่ง "restart web ให้เลย"):** kill node pid 56732 บน 4502 → เปิดใหม่ `API_URL=https://casa-api.b-happiness.co.th/api/v1`. ยืนยัน bundle `/_nuxt/app.js` มี `casa-api` แล้ว ไม่เหลือ `127.0.0.1:4501`
  - **[DEBUG] 400 Bad Request บนมือถือ (เจ้าของถาม "400 ทำไม"):** สาเหตุ = ก่อน restart web ยังชี้ `127.0.0.1:4501` → บนมือถือ 127.0.0.1 คือตัวเครื่องเอง ยิง API ไม่ถึง. **หายหลัง restart** — พิสูจน์: ขอ OTP ผ่าน casa-api สำเร็จ เขียน `SMS_VERIFY` (REF aKntN2→781250). รีโปรใน Chrome: โหลด casa-web→LINE login(session เดิม)→`/verify_phone` network 30 req 200 หมด ไม่มี casa-api call จน submit. `WHITE_LIST=*` ตัด CORS ทิ้ง
  - **OTP ตอนนี้ = stub** (ENVIRONMENT=localhost): ไม่ส่ง SMS จริง รหัสอยู่ใน DB table **`SMS_VERIFY`** (`REF_CODE`→`VERIFY_CODE`) + หน้าต่าง MEMBER-API. ดึงรหัส: `docker exec ... psql ... SELECT "REF_CODE","VERIFY_CODE" FROM "SMS_VERIFY" ORDER BY "SMS_VERIFY_ID" DESC`. (table `OTP` ว่าง ไม่ได้ใช้). SMS จริง: `toggle-sms.ps1 real` (cap 5)
  - **ค้าง:** เจ้าของตั้ง LIFF Endpoint=`https://casa-web.b-happiness.co.th` ใน LINE console (ครั้งเดียวถาวร) + regenerate `auth.token` บน VPS (token เผลอโผล่ใน chat)
- **[BUILD + TEST] J Point stub↔UAT toggle (เจ้าของสั่ง "เซ็ต .env แล้วเทสสลับ stub→UAT"):** ทำ `toggle-jpoint.ps1` (`show|stub|uat|prod -yes`) แก้ 4 บรรทัด `JPOINT_*` ใน `e-loyalty-api/.env` แล้วรีสตาร์ท member API (แพทเทิร์นเดียวกับ toggle-sms). ค่า UAT/PROD แยกไว้ใน `e-loyalty-api/.jpoint-targets.json` (secret — เพิ่มใน `.gitignore` แล้ว, ตอนนี้ยังเป็น placeholder). guard: uat/prod ที่ยังไม่กรอก = บล็อก, prod ต้องมี `-yes`. สคริปต์เป็น ASCII ล้วน (เลี่ยง PS5.1 อ่าน .ps1 ไทยเป็น ANSI แล้ว parser แตก)
  - **smoke test ผ่าน (กับ stub):** `scratchpad/jpoint-smoke.js` เรียก service จริง `v1/service/jpoint.js` → auth OK → register/lookup member → burn 10 → ยอด 500→490 (ตรง). แปลว่า code path ที่จะคุย UAT ทำงานถูก, สลับ stub↔UAT เหลือแค่เปลี่ยน env 4 ค่า
  - **ยังเทส UAT จริงไม่ได้** จนกว่าจะมี URL+credential จาก J Point (เพิ่งร่างเมลขอ). พอค่ามา: กรอกใน `.jpoint-targets.json` → `.\toggle-jpoint.ps1 uat` → รัน smoke อีกรอบ (เทียบ: UAT ต้องใช้ ID card ปลอมเท่านั้น)
  - ไฟล์ `ข้อมูล ลูกค้า crmtest.xlsx` (root) = export PROFILE 11 แถว (ชื่อ/อีเมลซ้ำ 1 ค่า, ID_CARD 13 หลักต่างกัน 11 ค่า, ไม่มีเบอร์). เจ้าของบอกเป็นข้อมูลเทส — **ยังไม่นำเข้า/ส่งไปไหน** รอเจ้าของสั่งว่าจะใช้ทำอะไร (ถ้าจะ push เข้า J Point UAT ต้องยืนยันว่า ID card เป็นของปลอมก่อน)
- **[DEMO ในแอปจริง] redeem J Point เห็นแต้มลดบนหน้าจอ (เจ้าของสั่ง "โชว์ในแอปจริง"):** เปิด member web (e-loyalty-web :4502) ชี้ `API_URL=http://127.0.0.1:4501/api/v1` (local, ไม่ผ่าน tunnel) → เข้า `/home` ตรง (เลี่ยง index.vue ที่บังคับ LINE login) → inject @nuxtjs/auth token (localStorage `auth._token.local` + `$axios.setToken`) ข้าม LINE/OTP ด้วย member เทส (PROFILE 72, MOBILE 0990009999) → หน้า home โชว์ **"1,000 คะแนน"** (จาก `/profile/profile_jpoint`→stub) → `/privilege/26` คูปองเดโม cat2 cost 300 → กดแลก→ยืนยัน→ **"แลกคูปองสำเร็จ"** → กลับ home โชว์ **"700 คะแนน"** (ลด 300 จริง). seed: `scratchpad/jpoint-demo-seed.js` (คง member+คูปอง 5 ใบ+1000 แต้มไว้ให้เล่นซ้ำ; รีเซ็ตแต้ม: POST stub `/test/set-balance`)
  - ข้อค้นพบ UI: home แสดงแต้ม J Point เฉพาะเมื่อ `user.connect_jpoint && result_connect_jpoint` (set โดย get_profile_jpoint) · ปุ่มแลกใน privilege disabled ถ้า `COUPON_USE_POINT > user.point_amount` → ต้องผ่าน home ก่อน (ตั้ง point_amount ใน store) แล้ว router.push (ไม่ full-reload) ไม่งั้น store รีเซ็ตเป็น 0
  - บริการที่เปิดไว้: web 4502 (local API), member-api 4501, stub 4598, DB 5440
- **[FIX + TEST] redeem_coupon dangling reservation — J Point แต้มไม่พอ (เจ้าของสั่งทำ ก):** reproduce บั๊กก่อน (ตั้ง 5 แต้ม redeem คูปอง cat2 cost 300 → `status=false "Failed to send data"` แต้มไม่ถูกตัด **แต่ coupon ถูกจอง + COUPON_REDEEM ค้าง** = เสียคูปอง 1 ใบฟรี, คลาสเดียวกับ stamp). **แก้** member `v1/controller/coupon.js` `redeem_coupon`: ย้าย expiry check ขึ้น + เพิ่ม pre-check แต้มพอ (เหมือน `search_coupon`) + **burn ให้สำเร็จก่อน** แล้วค่อย `coupon_item.save()` จอง + `COUPON_REDEEM.create` (เดิมจอง/เขียนก่อน burn). เทสซ้ำ 2 เคส **ALL PASS**: A) 5 แต้ม→reject `40009 'point not enough'` ไม่จอง ไม่มี redeem row แต้มคงเดิม · B) 1000 แต้ม→success ตัด 300 เหลือ 700 จอง+redeem row (ไม่ regress). เทสถาวร: `e-loyalty-api/jpoint-tests/redeem-scenarios.js` + README (รัน `node jpoint-tests/redeem-scenarios.js`, output ไทยสะอาด, ALL PASS)
- **[TEST E2E] redeem คูปอง J Point + set แต้ม (เจ้าของสั่ง "ตั้ง 1000 แต้มแล้วเทส redeem"):** เพิ่ม test helper `POST /test/set-balance {telephone,amount}` ใน `local-jpoint-stub.js` (ตั้งแต้มเท่าไรก็ได้ ไว้เทสหลายเคส). เทส e2e ผ่าน member API จริง: ตั้ง stub member 1000 แต้ม → `POST /api/v1/coupon/redeem {id,type:'main'}` คูปอง `COUPON_CATAGORY=2` cost 300 → **HTTP 200 status=true, แต้ม 1000→700, coupon_item ถูกจอง, COUPON_REDEEM row ถูกสร้าง** = PASS. ข้อมูลเทสทั้งหมด (ZZZTEST + บัตรปลอม 1000000000001) ลบทิ้งหลังเทส
  - flow ยืนยัน (member `coupon.js` `redeem_coupon`): หา COUPON_ITEM ว่าง→จอง→สร้าง COUPON_REDEEM→ถ้า cat 2: `auth_jpoint`→`burn_point(**member.MEMBER_ID**, COUPON_USE_POINT)` (check ใช้ `MOBILE_NO`, burn ใช้ `MEMBER_ID`=J Point accountNumber). redeem_coupon **ไม่เช็กแต้มพอก่อน burn** (มีแต่ใน search_coupon) — ถ้าแต้มไม่พอ stub ตอบ 400→"Failed to send data" (แต่ coupon ถูกจอง+COUPON_REDEEM ค้างไปแล้ว = บั๊ก dangling แบบเดียวกับ stamp, ยังไม่แก้ รอสั่ง)
  - สคริปต์เทส: `scratchpad/jpoint-redeem-test.js` (รันซ้ำได้, idempotent) · member-api(4501)+stub(4598)+DB(5440) รันอยู่
- **[สำรวจ + FIX + TEST] Stamp / "10 แก้ว → คูปอง" (เจ้าของสั่งทำ ก):** ไล่อ่าน chain ครบ (`stamp.js`→`casa_pos` model→`service/casa_pos.js`→`service/promotions.js`→redeem ใน member `coupon.js`). **ระบบสะสมแก้ว+แจกรางวัลมีอยู่แล้ว** (POS push เข้า CASA_POS, 1 แก้ว=1 แถว AVAILABLE, นับด้วยเบอร์ข้ามร้านอยู่แล้ว; แจกรางวัล 2 ทาง = POS ยิง ProductCode→assign คูปอง hardcode #157/#141, หรือ แอป redeem คูปอง type '4' เผา 10 แถว). เจอ+แก้บั๊ก logic 2 ตัวใน redeem (member `coupon.js`):
  1. **ไม่เช็คยอดก่อนแลก** → มีแต้มไม่ถึง 10 ก็กดแลกได้ เผาเท่าที่มี + แจกคูปองฟรี → เพิ่ม guard เช็ค `sum(TOTAL_QTY) >= 10` **ก่อน** reserve คูปอง (ไม่งั้นต้อง undo การจอง/COUPON_REDEEM)
  2. **`count === 10` เทียบเป๊ะ** → ถ้ามีแถว TOTAL_QTY>1 count กระโดดข้าม 10 → เผาแต้มทิ้งหมด → แก้เป็น `>= 10`
  - เทส 3 เคส (test member/coupon แยก ลบทิ้งหมด): A) 5 แต้ม→reject ไม่เผา ไม่แจก · B) 12 แต้ม→success เผา 10 เหลือ 2 ได้คูปอง 1 · C) 9×1+2×3(=15)→หยุดที่ 10 เหลือ 1 แถว/3 แต้ม (บั๊กเดิมจะเผาหมด)
  - **POS questions (= ที่สเปกว่า "เวริฟายกับ POS") สรุปไว้ใน thread A** — ส่วน cross-brand accrual จริงยังต้องรอ POS
- **[FIX ทั้งชุด + TEST] bug class non-numeric PK → pg error leak (เจ้าของสั่งไล่แก้ทั้งชุด):** ใส่ guard `parseInt + Number.isInteger>0 → 400` ทุก endpoint `/detail/:id` ที่ param ลง integer column + null-check กัน `.get()/.DISABLE` crash
  - **member (5):** `coupon.find_one` (+404 not-found), `coupon.get_my_coupon_by_id`, `blog.find_one`, `card.find_one`, `privilege.find_one`
  - **backoffice (7):** `coupon.find_one` (+404), `banner.find_one`, `blog.find_one`, `card.find_one`, `customer.find_one`, `coupon.upload_coupon_items` + `add_coupon_code` (+ `t.rollback()` กัน transaction ค้าง)
  - (`brand.find_one` แก้ไปก่อนหน้าแล้ว) · `admin/customer.get_profile` ใช้ req.user = JWT ไม่ใช่ param → ไม่ต้องแก้
  - เทส 10 endpoint: non-numeric → **clean 400 ไม่ leak** ทุกตัว, valid id ยังทำงาน, id ไม่มีจริง → 404 ไม่ crash
- **[CHANGE] Admin coupon filter → เฉพาะแบรนด์ (เจ้าของสั่ง):** `GET /coupon/list?brand=` เปลี่ยนจาก "brand OR null" เป็น **brand-only** (`BRAND_ID = brand`). เทส: brand=2→เฉพาะ b2 (ไม่เอา null), ไม่ส่ง→ทั้งหมด, abc→ทั้งหมดไม่ 500
- **[BUILD+TEST] My Profile ลูกค้าแก้เอง (เสร็จ + เทส security ผ่าน):** member `POST /api/v1/profile/update` ใหม่ (`controller/profile.js` + `router/profile.js`). แก้ได้เฉพาะ allow-list: FIRST_NAME, LAST_NAME, EMAIL, GENDER, BIRTHDATE. **ฟิลด์ auth/KYC แก้ไม่ได้โดยตั้งใจ** (MOBILE_NO=คีย์ login/OTP, ID_CARD, PASSPORT_NO, MEMBER_ID, CUSTOMER_GRADE, J-Point) — เปลี่ยนเบอร์ = ช่องโหวต account takeover ต้องผ่าน OTP ไม่ใช่หน้านี้. guard: birthdate/email ไม่ถูกต้อง→400 (กัน invalid→500 leak). เทส: valid ok, bad birthdate/email→400, body ว่าง→400, profile ไม่มี→404, **ยิง mobile_no/id_card/member_id/customer_grade เข้ามา→ถูกเมินหมด** (เทสกับ PROFILE_ID=4 mock แล้ว restore)
- **[BUILD+TEST] Admin coupon list ฟิลเตอร์แบรนด์ (เสร็จ + เทสผ่าน):** backoffice `GET /api/v1/coupon/list?brand=<id>` เติมฟิลเตอร์ `BRAND_ID = brand OR null` (semantic เดียวกับฝั่ง member, NaN-guard). เทส: brand=2→เฉพาะ b2+null, brand=3→เฉพาะ b3+null, ไม่ส่ง→ทั้งหมด, abc/0→เมิน ไม่ 500. **หมายเหตุ semantic:** รวม null (คูปองทุกแบรนด์) ด้วย — ถ้าต้องการ "เฉพาะแบรนด์นั้นจริงๆ" แก้ 1 บรรทัด
  - **[bug เดิม (ยังไม่แก้ scope)]** `GET /coupon/detail/abc` ฝั่ง backoffice `findByPk(id)` ไม่ validate → leak pg error เหมือน brand (เป็นโค้ดเวนเดอร์เดิม ไม่ใช่ของที่เพิ่มรอบนี้) — รอเจ้าของสั่งค่อยไล่แก้ทั้งชุด
- **[BUILD+TEST] Coupon brand assignment + member brand filter (เสร็จ + เทส adversarial ผ่าน):**
  - **Backoffice** `controller/coupon.js`: create/update รับ `brand_id` → เขียน `COUPON.BRAND_ID`. เทสผ่าน (ผ่าน **POST** `/coupon/update` ไม่ใช่ PATCH): create brand=2→2, update→3, update ไม่ส่ง brand_id → **คง 3** (preserve), brand_id="" → NULL (เคลียร์). route: create/update = POST, change_status = PATCH
  - **Member** `controller/coupon.js`: `find_all` (`/coupon/list?brand=`) + `get_home_coupons` ใหม่ (`/coupon/home?brand=`) ฟิลเตอร์ `BRAND_ID = brand OR NULL` (null = ทุกแบรนด์). `/home` ไม่ส่ง brand → ปัก RECOMMENDED 2 ตัวบน + ล่าสุดเติมให้ครบ 6
  - **[BUG พบ+แก้]** member `?brand=abc` (ไม่ใช่ตัวเลข) → `parseInt=NaN` → Postgres 500 + leak DB error. แก้ด้วย `Number.isInteger(brandId)&&brandId>0` ก่อนใส่ where. เทสซ้ำ: abc/0/-5/1.9 ไม่ 500 แล้ว
- **[BUG พบ+แก้] Brand API 3 จุด crash (unvalidated numeric → pg error leak, คลาสเดียวกับ NaN bug):**
  - `GET /brand/detail/abc` → leak `invalid input syntax for type bigint` → แก้: validate id เป็นจำนวนเต็ม>0 ก่อน findByPk ไม่งั้นตอบ 400 `invalid brand_id`
  - `POST /brand/create` `sort_order:"abc"` → NaN → leak `integer: "NaN"` → แก้: parse แล้ว default 0 ถ้าไม่ใช่ integer
  - `PATCH /brand/update` `sort_order:"abc"` → leak เหมือนกัน (แถวไม่เสีย, atomic) → แก้: ตอบ 400 `invalid sort_order`
  - เทสซ้ำหลัง restart: ทั้ง 3 ตอบสะอาด ไม่ leak, path ปกติยังทำงาน (detail/1=CASA, create sort=0, update sort=5)
  - **nit (ไม่แก้ ตามแพตเทิร์นเวนเดอร์):** update brand_id ที่ไม่มีจริง → ตอบ success (0 rows); change_status รับค่าอะไรก็ได้ (เช่น "Garbage") ไม่มี enum validation
- **[BUILD] Backoffice BRAND API (เสร็จ + เทส e2e ผ่าน):** `controller/brand.js` + `router/brand.js` + wire ใน `v1/index.js` → `/api/v1/brand` (auth). CRUD: `GET /`, `GET /detail/:id`, `POST /create`, `PATCH /update`, `PATCH /change_status`. เทสครบ create→read→update→change_status→delete (seed คง 4 แบรนด์). ยืนยัน **backoffice-api boot สะอาดกับ schema ใหม่** (BRAND + BRAND_ID ไม่ทำพัง) port 4503
- **[BUILD] ราก multi-brand Phase 1 (เสร็จ + เวริฟาย):** สร้าง model `BRAND` (`e-loyalty-backoffice-api/v1/model/brand.js`) + คอลัมน์ `BRAND_ID` nullable ใน COUPON/BANNER ทั้ง 2 api + seed 4 แบรนด์ (CASA id1 beverage=true, NINETY/WATER/TAKITE). ยืนยันใน DB แล้ว: BRAND 4 แถว, BRAND_ID bigint nullable บน COUPON+BANNER. `BRAND_ID=null` = ใช้ทุกแบรนด์ (ของเดิม Casa ไม่กระทบ)
  - setup รันซ้ำได้: `cd e-loyalty-backoffice-api && node setup-brand.js` (idempotent: findOrCreate + ADD COLUMN IF NOT EXISTS)
  - หมายเหตุ: `sync()` ไม่ alter ตารางเดิม → brand_id เพิ่มด้วย ALTER ในสคริปต์ (ไม่ใช่ sync)
  - ไฟล์แตะ: backoffice `model/brand.js`(ใหม่), `model/coupon.js`, `model/banner.js`, `model/associations.js`(require brand), `setup-brand.js`(ใหม่) · member `v1/model/coupon.js`, `v1/model/banner.js`
- อ่าน **`JVC Crm.pdf`** (6 หน้า สแกนจากเครื่อง Apeos C4570 วันนี้ ไม่มี text layer ต้อง render เป็นรูป): เป็น **เอกสาร Change Request (CR) ของ JVC "CR Brewing Happiness Group CRM"** = สเปก multi-brand ฉบับทางการ (เนื้อหาตรงกับ meeting notes Dec 1) — ดูสรุปใน thread A ด้านบน
- สร้างเอกสารเสนอ **"แผน Migrate Frontend Vue 2 → Vue 3"** เป็น Claude Doc (มี roadmap 4 เฟสเป็นภาพ) — https://claude.ai/artifact/1MDnce72evPmPUAiWJJ2kg
- สำรวจ stack จริงจาก package.json ครบ 6 โปรเจกต์ · ยืนยัน backoffice-api ข้างในชื่อ `e-leasing-backend` (JVC ก๊อปจากโปรเจกต์ Singer) และมี mssql/tedious (ต่อ SQL Server อีกตัว)
- สร้างไฟล์ `agenttimeline.md` นี้ (เจ้าของสั่งให้ทำ handoff log และบันทึกทุกครั้ง)

### ก่อนหน้า (สรุป)
- ทำ hard cap SMS จริง 5 ครั้ง (otp.js + toggle-sms.ps1 + .sms-real-count) ผ่าน self-check
- เปิดระบบใหม่หลัง host/Docker รีสตาร์ท (7 service + DB + 2 tunnel) เวริฟาย 200
- อ่าน meeting notes "Dec 1" สรุป roadmap multi-brand
