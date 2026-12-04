require('dotenv').config()
var whitelist = [
    'http://localhost',
    'https://localhost',
    // WHITELIST may be a comma-separated list of origins (localhost + LAN IP, etc.)
    ...((process.env.WHITELIST || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean))
];

module.exports = {
    "origin": whitelist,
    "methods": "GET,HEAD,PUT,PATCH,POST,DELETE",
    "preflightContinue": false,
    "optionsSuccessStatus": 204
};


