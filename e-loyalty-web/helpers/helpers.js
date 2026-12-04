const  { format } = require("date-fns");

const helpers = {
    //* map ข้อมูลเพิ่มเลขลำดับของแถวในแต่ละหน้า
    pagination(data, from) {

      let i = 1;
      if (data && data.map) {
        data.map(item => {
          item["number_row_pagination"] = from === 1 ? i++ : from++;
          return item;
        });
      }

      return data;
    },
    //* ใช้แสดงข้อมูลแบบ nested object แก้ปัญหา Cannot read property 'xxx' of undefined ใน vue template (เพราะใน vue 2 ใช้ optional chaining aaa?.bbb?.ccc ใน template ไม่ได้)
    getSafe(fn) {
      try {
        return fn();
      } catch (e) {}
    },
    //* ฟังก์ชั่นวันที่แบบไทย
    thaiDate(timestamp, shortDay = true, shortMonth = true, time = true) {
      const setFormat = format(
          timestamp ? new Date(timestamp) : new Date(),
          "yyyy-MM-dd HH:mm:ss"
        );

      const splitSpace = setFormat.split(' ');
      const explodDate = splitSpace[0].split('-');

      const year = explodDate[0]; //ปี
      const month = explodDate[1]; //เดือน
      const day = explodDate[2]; //วัน

      let thDay = [];
      let thMonth = [];

      thDay = shortDay ? ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"] : ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
      thMonth = shortMonth ? ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน",
          "พฤษภาคม", "มิถุนายน", "กรกฏาคม", "สิงหาคม",
          "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"] : ["ม.ค", "ก.พ", "มี.ค", "เม.ย",
          "พ.ค", "มิ.ย", "ก.ค", "ส.ค", "ก.ย", "ต.ค", "พ.ย", "ธ.ค"];

      const a = new Date(timestamp); //สร้างวันที่จาก text ที่เลือกมา
      const x = a.getDay(); // ค่าวันในสัปดาห์ (0-6)
      const b = Number(month) - 1; // ค่าเดือน (1-12)
      const c = Number(year) + 543; // ค่า ค.ศ.บวก 543 ทำให้เป็น ค.ศ.
      // ${thDay[x]}
      let result;
      if(time){
        result = ` ${splitSpace[1]} น.`;
      }
      return `${day} / ${thMonth[b]} / ${c}` + result;

  },
    //* ตรวจสอบว่ามีค่าจริงไหม
    isset(item) {
      if (typeof item === "undefined" || item === "" || item === null || item === false) {
        return false;
      }

      return true;
    },
  //* คัดลอก array หรือ object เป็นก้อนใหม่
  clone(arrayOrObject) {
    try {

    return JSON.parse(JSON.stringify(arrayOrObject));
    } catch (error) {
      // console.error('clone error: ', error.message);
    }

  },

  convertFileToBase64FromUrl(urlFile, newFieldName) {
    const dT = new DataTransfer(); // specs compliant (as of March 2018 only Chrome)
    dT.items.add(new File([urlFile], newFieldName));

    //Check File is not Empty
    if (dT.files.length > 0) {
      return new Promise((resolve, reject) => {
        // Select the very first file from list
        const fileToLoad = dT.files[0];

        // FileReader function for read the file.
        const fileReader = new FileReader();
        let base64;
        // Onload of file read the file content
        fileReader.onload = function (fileLoadedEvent) {
          base64 = fileLoadedEvent.target.result;
          // Print data in console
          console.log("convertFileToBase64FromUrl helpers", base64);
          resolve(base64);
        };
        // Convert data to base64
        fileReader.readAsDataURL(fileToLoad);
      });
    }
  },
  thai_datetime(create_date) {
    const date = new Date(create_date);
    const thai_date = date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    const thai_time = date.toTimeString().substring(0, 5)
    return `${thai_date} ${thai_time}`
  },
  thai_date(create_date) {
    const date = new Date(create_date);
    const thai_date = date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    return `${thai_date}`
  },
  currency_Format(val, digit) {
    if (typeof val === 'undefined') val = 0;

    const formatter = new Intl.NumberFormat('th-TH', {
        minimumFractionDigits: digit ? 2 : 0,
    });

    return formatter.format(val);
  }
};

export default helpers;
