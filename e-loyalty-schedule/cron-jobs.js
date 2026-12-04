const cron = require("node-cron");
const sql = require("mssql");
const { Op, where, QueryTypes } = require("sequelize");
const { sequelize } = require("./config/connect");

var fs = require("fs");
const nodemailer = require("nodemailer");
const path = require("path");
const createCsvWriter = require("csv-writer").createObjectCsvWriter;

const axios = require("axios");
const {
  write_data_to_csv,
  upload_file_to_sftp,
  format_date,
  write_data_to_csv_redeem,
  format_date_time_period,
} = require("./services/util");
const { unlinkSync } = require("fs");
const transporter = require("./services/mailer");

cron.schedule("0 2 * * *", async () => {
  console.log("Run task at 02 : 00 Every Day");
  await report();
  await redeem();
});

const report = async () => {
  console.log("userData");

  let current_date = new Date(
    new Date().setDate(new Date().getDate() - 1),
  ).toLocaleDateString("en-ZA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  let first_date = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1,
  ).toLocaleDateString("en-ZA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  console.log(first_date);
  console.log(current_date);

  const start_date = `${first_date.substring(0, 4)}-${first_date.substring(5, 7)}-${first_date.substring(8, 10)} 00:00:00`;
  const end_date = `${current_date.substring(0, 4)}-${current_date.substring(5, 7)}-${current_date.substring(8, 10)} 23:59:59`;

  let filename = `coe-${current_date.substring(0, 4)}${current_date.substring(5, 7)}${current_date.substring(8, 10)}.csv`;

  try {
    let query = `select p.*, pa."UID" 
            from public."PROFILE" p, public."PROFILE_ACCOUNT" pa 
            where p."PROFILE_ID" = pa."PROFILE_ID"::integer
            and (pa."RENEW_UID" = true or ( pa."RENEW_UID" = false and p."CREATE_DATE" >= '2025-03-04 00:25:00'))
            order by p."PROFILE_ID" DESC`;

    console.log("query", query);

    let data = await sequelize.query(query, { type: QueryTypes.SELECT });

    console.log("data ", JSON.parse(JSON.stringify(data)));
    console.log("data ", data.length);

    const sorted_data = data.sort((a, b) => {
      return new Date(a.CreateDate) - new Date(b.CreateDate);
    });

    // console.log("result", result);

    let result = sorted_data.map((item) => {
      return {
        PROFILE_ID: item.PROFILE_ID,
        MEMBER_ID: item.MEMBER_ID,
        MOBILE_NO: item.MOBILE_NO,
        FIRST_NAME: item.FIRST_NAME,
        LAST_NAME: item.LAST_NAME,
        BIRTHDATE: format_date(new Date(item.BIRTHDATE)),
        GENDER: item.GENDER,
        EMAIL: item.EMAIL,
        PROFILE_LEVEL: item.PROFILE_LEVEL,
        LINE_ID: item.LINE_ID,
        LINE_UUID: item.LINE_UUID,
        WALLET_ID: item.WALLET_ID,
        ID_CARD: item.ID_CARD,
        PASSPORT_NO: item.PASSPORT_NO,
        ID_TYPE: item.ID_TYPE,
        PROFILE_REF_CODE: item.PROFILE_REF_CODE,
        PROFILE_REF_BY: item.PROFILE_REF_BY,
        CUSTOMER_GRADE: item.CUSTOMER_GRADE,
        CREATE_DATE: format_date(new Date(item.CREATE_DATE)),
        UPDATE_DATE: format_date(new Date(item.UPDATE_DATE)),
        SHOP_ID: item.SHOP_ID,
        LAST_LOGIN: format_date(new Date(item.LAST_LOGIN)),
        UID: item.UID,
      };
    });

    await write_data_to_csv(filename, result);

    const file_buffer = fs.readFileSync(filename);

    // console.log(file_buffer);
    const remote_path = `/${filename}`;

    await upload_file_to_sftp(file_buffer, remote_path);

    await transporter.sendMail({
      from: "support@jventures.co.th",
      to: "teerasak@jventures.co.th",
      subject: `ข้อมูล casa ประจำวันที่ ${current_date.substring(0, 4)}${current_date.substring(5, 7)}${current_date.substring(8, 10)}`,
      attachments: [
        {
          filename: filename,
          path: `./${filename}`,
        },
      ],
    });
  } catch (error) {
    console.log("finally userData error", error);
  } finally {
    console.log("finally userData");
    unlinkSync(filename);
  }
};

const redeem = async () => {
  console.log("redeemData");

  let current_date = new Date(
    new Date().setDate(new Date().getDate() - 1),
  ).toLocaleDateString("en-ZA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  let first_date = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1,
  ).toLocaleDateString("en-ZA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  console.log(first_date);
  console.log(current_date);

  let filename = `redeem-casa-crm-${current_date.substring(0, 4)}${current_date.substring(5, 7)}${current_date.substring(8, 10)}.csv`;

  try {
    let query = `select ci.*, p."MEMBER_ID", p."FIRST_NAME", p."LAST_NAME", p."MOBILE_NO", c."COUPON_NAME_EN",c."COUPON_NAME_TH"
            from public."COUPON_ITEM" ci 
            inner join public."PROFILE" p on ci."PROFILE_ID"  = p."PROFILE_ID" 
            left join public."COUPON" c on c."COUPON_ID" = ci."COUPON_ID" 
            where ci."REDEEM_DATE" >= '${format_date_time_period(`${first_date} 00:00:00`)}'
            and ci."REDEEM_DATE" <= '${format_date_time_period(`${current_date} 23:59:59`)}'
            order by ci."COUPON_ITEM_ID" DESC`;

    console.log("query", query);

    let data = await sequelize.query(query, { type: QueryTypes.SELECT });

    console.log("data ", JSON.parse(JSON.stringify(data)));
    console.log("data ", data.length);

    let result = data.map((item) => {
      return {
        COUPON_ITEM_ID: item.COUPON_ITEM_ID,
        COUPON_ID: item.COUPON_ID,
        COUPON_NAME: item.COUPON_NAME_EN || item.COUPON_NAME_TH || "",
        PROFILE_ID: item.PROFILE_ID,
        MEMBER_ID: item.MEMBER_ID,
        FIRST_NAME: item.FIRST_NAME,
        LAST_NAME: item.LAST_NAME,
        MOBILE_NO: item.MOBILE_NO,
        REDEEM_DATE: format_date(new Date(item.REDEEM_DATE)),
        CREATE_DATE: format_date(new Date(item.CREATE_DATE)),
        UPDATE_DATE: format_date(new Date(item.UPDATE_DATE)),
        STATUS: item.STATUS,
      };
    });

    await write_data_to_csv_redeem(filename, result);

    const file_buffer = fs.readFileSync(filename);

    const remote_path = `/${filename}`;

    await upload_file_to_sftp(file_buffer, remote_path);
  } catch (error) {
    console.log("finally redeemData error", error);
  } finally {
    console.log("finally redeemData");
    if (fs.existsSync(filename)) {
      unlinkSync(filename);
    }
  }
};
