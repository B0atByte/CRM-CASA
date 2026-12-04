const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  pool: true,
  host: 'smtp.office365.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: { rejectUnauthorized: false },
})
transporter.verify().then(() => console.log('Connected to J-Flow JVC mail')).catch(err => console.error('J-Flow JVC mail error', err.message))

module.exports = transporter
