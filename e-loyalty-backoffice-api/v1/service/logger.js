const { format } = require('winston');
var winston = require('winston');
require('winston-daily-rotate-file');
var fs = require('fs');
var path = require('path');
const logDir = 'logs';

// Create the log directory if it does not exist
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

const filename = path.join(logDir, 'logs-%DATE%.log');
var transport = new winston.transports.DailyRotateFile({
  filename: filename,
  format:format.combine(
    format.timestamp({format: 'MM-DD-YYYY HH:mm:ss'}),
    format.align(),
    format.printf(info => `${info.level}: ${[info.timestamp]}: ${info.message}`),
  ),
  datePattern: 'YYYY-MM-DD',
  zippedArchive: true,
  maxSize: '20m',
  maxFiles: '14d'
});

var logger = winston.createLogger({
  transports: [
    transport
  ]
});
module.exports = logger;