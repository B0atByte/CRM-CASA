# jpoint-tests — เทส redeem คูปอง J Point (ผ่าน member API จริง)

เทสว่าการแลกคูปองชนิด J Point (`COUPON_CATAGORY = 2`) ตัดแต้มถูกต้อง และไม่เกิดบั๊ก
"คูปองค้าง" (dangling) ตอนแต้มไม่พอ

## ต้องรันพร้อมกัน 3 อย่างก่อน
1. **DB** — Docker `casa-eloyalty-db` (127.0.0.1:5440)
2. **member API** — `cd e-loyalty-api ; node index.js` (พอร์ต 4501)
3. **J Point stub** — `cd e-loyalty-api ; node local-jpoint-stub.js` (พอร์ต 4598)

(หรือเปิดทั้งชุดด้วย `.\start-casa.ps1` จาก root)

ดูว่า member API ชี้ stub อยู่ไหม: `.\toggle-jpoint.ps1 show` → ต้องเป็น `127.0.0.1:4598`

## รันเทส
```powershell
cd "e-loyalty-api"
node jpoint-tests\redeem-scenarios.js
```
ควรได้ `สรุป : ALL PASS ✅`
- **เคส A** แต้มไม่พอ (5, คูปอง 300) → ปฏิเสธ `40009 point not enough`, แต้มคงเดิม, ไม่จองคูปอง
- **เคส B** แต้มพอ (1000) → สำเร็จ, 1000→700, จองคูปอง + บันทึก COUPON_REDEEM

ข้อมูลเทสทั้งหมด (ZZZTEST + บัตรปลอม `1000000000001`) ถูกลบทิ้งทุกครั้งที่รัน

## ตั้งแต้มเองเพื่อเทสเคสอื่น
stub มี test helper ตั้งแต้มเท่าไรก็ได้ (ไม่ใช่ endpoint จริงของ J Point):
```powershell
Invoke-RestMethod -Method Post http://127.0.0.1:4598/test/set-balance `
  -ContentType application/json -Body '{"telephone":"0990001234","amount":1000}'
```
