const { format } = require("date-fns");
const XLSX = require("xlsx");
const Papa = require("papaparse");

const helpers = {
  //* map ข้อมูลเพิ่มเลขลำดับของแถวในแต่ละหน้า
  pagination(data, from) {
    let i = 1;
    data?.map((item) => {
      item["number_row_pagination"] = from === 1 ? i++ : from++;
      return item;
    });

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

    const splitSpace = setFormat.split(" ");
    const explodDate = splitSpace[0].split("-");

    const year = explodDate[0]; //ปี
    const month = explodDate[1]; //เดือน
    const day = explodDate[2]; //วัน

    let thDay = [];
    let thMonth = [];

    thDay = shortDay
      ? ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."]
      : ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
    thMonth = shortMonth
      ? [
          "ม.ค",
          "ก.พ",
          "มี.ค",
          "เม.ย",
          "พ.ค",
          "มิ.ย",
          "ก.ค",
          "ส.ค",
          "ก.ย",
          "ต.ค",
          "พ.ย",
          "ธ.ค",
        ]
      : [
          "มกราคม",
          "กุมภาพันธ์",
          "มีนาคม",
          "เมษายน",
          "พฤษภาคม",
          "มิถุนายน",
          "กรกฏาคม",
          "สิงหาคม",
          "กันยายน",
          "ตุลาคม",
          "พฤศจิกายน",
          "ธันวาคม",
        ];

    const a = new Date(timestamp); //สร้างวันที่จาก text ที่เลือกมา
    const x = a.getDay(); // ค่าวันในสัปดาห์ (0-6)
    const b = Number(month) - 1; // ค่าเดือน (1-12)
    const c = Number(year) + 543; // ค่า ค.ศ.บวก 543 ทำให้เป็น ค.ศ.
    // ${thDay[x]}
    let result;
    if (time) {
      result = ` ${splitSpace[1]} น.`;
    }
    return `${day}/${thMonth[b]}/${c}` + result;
  },
  //* ตรวจสอบว่ามีค่าจริงไหม
  isset(item) {
    if (
      typeof item === "undefined" ||
      item === "" ||
      item === null ||
      item === false
    ) {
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
          resolve(base64);
        };
        // Convert data to base64
        fileReader.readAsDataURL(fileToLoad);
      });
    }
  },
  thai_date(create_date) {
    const date = new Date(create_date);
    const thai_date = date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const thai_time = date.toTimeString().substring(0, 5);
    return `${thai_date} ${thai_time}`;
  },
  hiddenStartString(str, showLength) {
    let _showLength = showLength || 4;
    // Check if string length is more than 4
    if (str && str.length > _showLength) {
      // Replace all but the last 4 characters with 'x'
      return "x".repeat(str.length - _showLength) + str.slice(-_showLength);
    }
    // If string length is 4 or less, return the string as is
    return str;
  },
  hiddenEmail(email, showLength) {
    if (email) {
      const [localPart, domain] = email.split("@");
      let _showLength = showLength || 3;
      // Check if localPart has more than 3 characters
      if (localPart.length > _showLength) {
        // Show first 3 characters, hide the rest with 'x'
        return (
          localPart.slice(0, _showLength) +
          "x".repeat(localPart.length - _showLength) +
          "@" +
          domain
        );
      }
    }
    // If localPart has 3 or fewer characters, return as is
    return email;
  },
  formatBuddhistDate(d, showTime = true) {
    const date = new Date(d);
    const day = String(date.getDate()).padStart(2, "0"); // Pad day to 2 digits
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Pad month to 2 digits
    const year = date.getFullYear() + 543; // Add 543 to the Gregorian year
    const hours = String(date.getHours()).padStart(2, "0"); // Pad hours to 2 digits
    const minutes = String(date.getMinutes()).padStart(2, "0"); // Pad minutes to 2 digits
    const seconds = String(date.getSeconds()).padStart(2, "0"); // Pad seconds to 2 digits

    return `${day}/${month}/${year}${
      showTime ? ` ${hours}:${minutes}:${seconds}` : ""
    }`;
  },
  importFile(file) {
    if (!file) return;

    const fileType = file.name.split(".").pop().toLowerCase();
    if (fileType === "xlsx") {
      // Handle Excel files
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        // this.importedData = sheetData;
        return sheetData;
      };
      reader.readAsArrayBuffer(file);
    } else if (fileType === "csv") {
      // Handle CSV files
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          return result.data;
        },
        error: (error) => {
          console.error("Error parsing CSV:", error);
        },
      });
    }
  },
  importFile(file) {
    if (!file) return;

    const fileType = file.name.split(".").pop().toLowerCase();
    if (fileType === "xlsx") {
      // Handle Excel files
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        // this.importedData = sheetData;
        return sheetData;
      };
      reader.readAsArrayBuffer(file);
    } else if (fileType === "csv") {
      // Handle CSV files
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          return result.data;
        },
        error: (error) => {
          console.error("Error parsing CSV:", error);
        },
      });
    }
  },
  exportXLSX(data, filename) {
    const worksheet = XLSX.utils.json_to_sheet(data);

    // Create a new workbook and append the worksheet
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // Write the workbook to a file
    XLSX.writeFile(workbook, filename || `${new Date()}.xlsx`);
  },
  exportCSV(data, filename) {
    const csv = Papa.unparse(data); // Convert JSON to CSV format

    // Create a Blob and download the file
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename || `${new Date()}.xlsx`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
  blockNonEn(event) {
    const allowedKeys = /^[A-Za-z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/? ]$/;
    const specialKeys = [
      "Backspace",
      "ArrowLeft",
      "ArrowRight",
      "Tab",
      "Delete",
    ]; // Allow control keys

    if (!allowedKeys.test(event.key) && !specialKeys.includes(event.key)) {
      event.preventDefault(); // Block invalid input
    }
  },
  blockNonTh(event) {
    const allowedKeys = /[\u0E00-\u0E7F0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/? ]/;
    const specialKeys = [
      "Backspace",
      "ArrowLeft",
      "ArrowRight",
      "Tab",
      "Delete",
    ]; // Allow control keys

    if (!allowedKeys.test(event.key) && !specialKeys.includes(event.key)) {
      event.preventDefault(); // Block invalid input
    }
  },
};

export default helpers;
