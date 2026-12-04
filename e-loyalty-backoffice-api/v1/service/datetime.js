var moment = require('moment-timezone');

module.exports.now = () => {
  return moment().tz(process.env.TZ).format();
}

module.exports.timestampToDate =  (UNIX_timestamp) => {

  var a = new Date(UNIX_timestamp);
  var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var year = a.getFullYear();
  var month = months[a.getMonth()];
  var date = a.getDate();
  var hour = a.getHours();
  var min = a.getMinutes();
  var sec = a.getSeconds();
  var time = date + ' ' + month + ' ' + year + ' ' + hour + ':' + min + ':' + sec ;
  return time;

}

module.exports.getAgeRangeDates = (range) => {
  const current = new Date();
  const currentYear = current.getFullYear();
  const currentMount = current.getMonth();
  const currentDate = current.getDate();

  const minYear = currentYear - range.max - 1;
  const maxYear = currentYear - range.min;
  return {
    start: new Date(minYear, currentMount, currentDate),
    end: new Date(maxYear, currentMount, currentDate, 23, 59, 59, 999),
  };
};