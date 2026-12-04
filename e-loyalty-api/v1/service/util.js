const month_thai = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.']

function bin2hex(s) {
	// discuss at: http://locutus.io/php/bin2hex/
	// original by: Kevin van Zonneveld (http://kvz.io)
	// bugfixed by: Onno Marsman (https://twitter.com/onnomarsman)
	// bugfixed by: Linuxworld
	// improved by: ntoniazzi (http://locutus.io/php/bin2hex:361#comment_177616)
	//   example 1: bin2hex('Kev')
	//   returns 1: '4b6576'
	//   example 2: bin2hex(String.fromCharCode(0x00))
	//   returns 2: '00'

	var i
	var l
	var o = ''
	var n

	s += ''
	var str_arr = []
	for (i = 0, l = s.length; i < l; i++) {
		n = s.charCodeAt(i)
			.toString(16)
		var t = n.length < 2 ? '0' + n : n;
		o += n.length < 2 ? '0' + n : n
		if (i % 2 == 0) {

			str_arr[i + 1] = t
		} else {
			str_arr[i - 1] = t
		}
	}
	var text = str_arr.join('')
	return text.toUpperCase()
}

const generate_code = async (length) => {
  let result = '';
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const charactersLength = characters.length;
  let counter = 0;
  while (counter < length) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
    counter += 1;
  }
  return result; 
}

const format_date = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Add leading zero
  const day = String(date.getDate()).padStart(2, '0'); // Add leading zero
  return `${year}-${month}-${day}`;
};

const thai_date = (date) => {

	console.log('thai_date ',date);
	
	
	console.log(new Date(date).getFullYear());
	console.log(new Date(date).getMonth());
	console.log(new Date(date).getDate());

	const time = new Date(date).toLocaleTimeString('en-ZA', {
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
	});
	// new Date(date).toISOString().substring(14,16)
	
	
	return `${new Date(date).getDate()} ${month_thai[new Date(date).getMonth()]} ${new Date(date).getFullYear()} ${time.substring(0,2)}:${time.substring(3,5)} น.`
}

const format_date_time = (data) => {
	return `${data.substring(0,4)}-${data.substring(5,7)}-${data.substring(8,10)} ${data.substring(11,14)}:${data.substring(15,17)}:${data.substring(18,20)}`
}

module.exports = {
  bin2hex,
	generate_code,
	format_date,
	thai_date,
	format_date_time
}