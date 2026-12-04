const express = require('express')

// const app = express()

require('dotenv').config()
require('./cron-jobs.js');

const PORT = process.env.PORT || 6001;

// app.listen(PORT, () => {
//     console.log(`Listening on port ${PORT}`)
// })