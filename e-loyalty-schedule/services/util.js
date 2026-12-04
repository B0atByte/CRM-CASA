const createCsvWriter = require("csv-writer").createObjectCsvWriter;

const SFTPClient = require("ssh2-sftp-client");

const sftp_config = {
  host: process.env.SFTP_HOST,
  port: Number(process.env.SFTP_PORT) || 2222,
  username: process.env.SFTP_USER,
  password: process.env.SFTP_PASS,
  algorithms: {
    cipher: ["aes128-cbc", "aes256-cbc"], // ระบุ cipher ที่ต้องการ
  },
};

const write_data_to_csv = async (path, data) => {
  // กำหนดหัวข้อคอลัมน์ใน CSV
  const csvWriter = createCsvWriter({
    path: path,
    header: [
      { id: "PROFILE_ID", title: "PROFILE_ID" },
      { id: "MEMBER_ID", title: "MEMBER_ID" },
      { id: "MOBILE_NO", title: "MOBILE_NO" },
      { id: "FIRST_NAME", title: "FIRST_NAME" },
      { id: "LAST_NAME", title: "LAST_NAME" },
      { id: "BIRTHDATE", title: "BIRTHDATE" },
      { id: "GENDER", title: "GENDER" },
      { id: "EMAIL", title: "EMAIL" },
      { id: "PROFILE_LEVEL", title: "PROFILE_LEVEL" },
      { id: "LINE_ID", title: "LINE_ID" },
      { id: "LINE_UUID", title: "LINE_UUID" },
      { id: "WALLET_ID", title: "WALLET_ID" },
      { id: "ID_CARD", title: "ID_CARD" },
      { id: "PASSPORT_NO", title: "PASSPORT_NO" },
      { id: "ID_TYPE", title: "ID_TYPE" },
      { id: "PROFILE_REF_CODE", title: "PROFILE_REF_CODE" },
      { id: "PROFILE_REF_BY", title: "PROFILE_REF_BY" },
      { id: "CUSTOMER_GRADE", title: "CUSTOMER_GRADE" },
      { id: "CREATE_DATE", title: "CREATE_DATE" },
      { id: "UPDATE_DATE", title: "UPDATE_DATE" },
      { id: "SHOP_ID", title: "SHOP_ID" },
      { id: "LAST_LOGIN", title: "LAST_LOGIN" },
      { id: "UID", title: "UID" },
      // เพิ่มคอลัมน์ตามที่คุณต้องการ
    ],
  });

  // เขียนข้อมูลลงใน CSV
  await csvWriter.writeRecords(data);

  console.log("CSV file has been written.");
};

const write_data_to_csv_redeem = async (path, data) => {
  // กำหนดหัวข้อคอลัมน์ใน CSV สำหรับการแลกรับสิทธิ์
  const csvWriter = createCsvWriter({
    path: path,
    header: [
      { id: "COUPON_ITEM_ID", title: "COUPON_ITEM_ID" },
      { id: "COUPON_ID", title: "COUPON_ID" },
      { id: "COUPON_NAME", title: "COUPON_NAME" },
      { id: "PROFILE_ID", title: "PROFILE_ID" },
      { id: "MEMBER_ID", title: "MEMBER_ID" },
      { id: "FIRST_NAME", title: "FIRST_NAME" },
      { id: "LAST_NAME", title: "LAST_NAME" },
      { id: "MOBILE_NO", title: "MOBILE_NO" },
      { id: "REDEEM_DATE", title: "REDEEM_DATE" },
      { id: "CREATE_DATE", title: "CREATE_DATE" },
      { id: "UPDATE_DATE", title: "UPDATE_DATE" },
      { id: "STATUS", title: "STATUS" },
    ],
  });

  // เขียนข้อมูลลงใน CSV
  await csvWriter.writeRecords(data);

  console.log("CSV file redeem has been written.");
};

async function upload_file_to_sftp(file, remote_path) {
  const client = new SFTPClient();

  try {
    console.log("Connecting to SFTP...");
    await client.connect(sftp_config);

    await client.put(file, remote_path);
    console.log("File uploaded successfully!");
  } catch (err) {
    console.error("Error uploading file:", err.message);
  } finally {
    client.end();
  }
}

function format_date(date) {
  // return `${new Date(date).toISOString().substring(0,10)} ${new Date(date).toISOString().substring(11,19)}`
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // เดือนเริ่มที่ 0
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  // หาค่า Timezone Offset ในหน่วยนาที แล้วแปลงเป็นชั่วโมงและนาที
  const timezone_offset = -date.getTimezoneOffset(); // เป็นลบเพื่อแปลงเป็น +07
  const timezone_hours = String(Math.floor(timezone_offset / 60)).padStart(
    2,
    "0",
  );
  const timezone_minutes = String(timezone_offset % 60).padStart(2, "0");
  const timezone_sign = timezone_offset >= 0 ? "+" : "-";

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}${timezone_sign}${timezone_hours}:${timezone_minutes}`;
}

const format_date_time_period = (data) => {
  return `${data.substring(0, 4)}-${data.substring(5, 7)}-${data.substring(8, 10)} ${data.substring(11, 13)}:${data.substring(14, 16)}:${data.substring(17, 19)}`;
};

module.exports = {
  write_data_to_csv,
  upload_file_to_sftp,
  format_date,
  write_data_to_csv_redeem,
  format_date_time_period
};
