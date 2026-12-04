// setup-brand.js — one-time, idempotent setup for the multi-brand foundation.
// Creates the BRAND table (via sync), adds nullable BRAND_ID to COUPON/BANNER (via
// ALTER, because sequelize.sync() never alters existing tables), and seeds the brands.
// Safe to re-run. Local/test DB only. Run from this folder:  node setup-brand.js
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const sequelize = require("./v1/config/connect");
const BRAND = require("./v1/model/brand");

// Brand list from the Dec-1 meeting notes / JVC CR spec. IS_BEVERAGE = joins the
// stamp/reward program (admin can change later in back office). Names are placeholders
// the back office can edit; logos/colors/branch URLs filled in later.
const BRANDS = [
  { BRAND_CODE: "CASA",   BRAND_NAME_TH: "คาซา ลาแปง",  BRAND_NAME_EN: "Casa Lapin", IS_BEVERAGE: true,  SORT_ORDER: 1 },
  { BRAND_CODE: "NINETY", BRAND_NAME_TH: "ไนน์ตี้แกรม", BRAND_NAME_EN: "Ninetygram", IS_BEVERAGE: false, SORT_ORDER: 2 },
  { BRAND_CODE: "WATER",  BRAND_NAME_TH: "วอเตอร์ฟุต",  BRAND_NAME_EN: "Waterfoot",  IS_BEVERAGE: false, SORT_ORDER: 3 },
  { BRAND_CODE: "TAKITE", BRAND_NAME_TH: "ทาคิเตะ",     BRAND_NAME_EN: "Takite",     IS_BEVERAGE: false, SORT_ORDER: 4 },
];

(async () => {
  try {
    await sequelize.synced;   // connect.js already kicked off authenticate() + sync()
    await sequelize.sync();   // ensure BRAND table exists (idempotent; creates only missing tables)

    // sync() never alters existing tables -> add BRAND_ID by hand (idempotent)
    await sequelize.query('ALTER TABLE "COUPON" ADD COLUMN IF NOT EXISTS "BRAND_ID" BIGINT');
    await sequelize.query('ALTER TABLE "BANNER" ADD COLUMN IF NOT EXISTS "BRAND_ID" BIGINT');

    for (const b of BRANDS) {
      const [row, created] = await BRAND.findOrCreate({ where: { BRAND_CODE: b.BRAND_CODE }, defaults: b });
      console.log(`${created ? "created" : "exists "}  ${row.BRAND_CODE.padEnd(7)} -> ${row.BRAND_NAME_EN} (id ${row.BRAND_ID}, beverage=${row.IS_BEVERAGE})`);
    }

    const count = await BRAND.count();
    const cols = await sequelize.query(
      `SELECT table_name, column_name FROM information_schema.columns
       WHERE column_name='BRAND_ID' AND table_name IN ('COUPON','BANNER') ORDER BY table_name`,
      { type: sequelize.QueryTypes.SELECT }
    );
    console.log("BRAND rows:", count);
    console.log("BRAND_ID columns on:", cols.map((c) => c.table_name).join(", ") || "(none!)");
    console.log("DONE");
    process.exit(0);
  } catch (e) {
    console.error("SETUP FAILED:", e.message);
    process.exit(1);
  }
})();
