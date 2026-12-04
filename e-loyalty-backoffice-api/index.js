require( 'dotenv' ).config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const bodyParser = require('body-parser');
const app = express();
// var shell = require('shelljs');

const helmet = require("helmet");
const { SuccessResponse } = require('./v1/common/response');

app.use(require('response-time')((req, res, time) => console.log(JSON.stringify({
  message: `${req.method} ${req.originalUrl} - ${time.toFixed(0)}ms`,
  request: {
    method: req.method,
    url: req.originalUrl,
  },
  credential: {
    admin: req.admin,
    user: req.user,
    role: req.role,
  },
  response: {
    code: res.statusCode,
    error: req.error,
    result: req.result,
    time,
  },
}))))

app.use( helmet() )
const corsOptions = {
	// WHITELIST may list several origins (comma-separated): split so cors reflects
	// the single matching origin instead of one invalid comma-joined value.
	'origin': (process.env.WHITELIST || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean)
};

app.use( cors( corsOptions ) );

app.use(express.json({limit: '50mb'}));
app.use(express.urlencoded({limit: '50mb', extended: true}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

global.__baseDir = __dirname;

app.use((req, res, next) => {
  req.from = req.headers['x-original-forwarded-for'] || 'admin'
  next()
})

// serve uploaded images from ./files/<folder> at /<folder>
// (card->/vip, coupon->/images, banner->/banners, blog->/blogs).
// NOTE: ./files/receipts is intentionally NOT served (may contain customer PII).
// helmet sets Cross-Origin-Resource-Policy: same-origin by default, which blocks
// cross-origin <img> loads from the backoffice-web origin — relax it for these static files.
const allowCrossOrigin = (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
};
for (const folder of ['vip', 'images', 'banners', 'blogs']) {
  app.use(`/${folder}`, allowCrossOrigin, express.static(path.join(__dirname, 'files', folder)));
}

app.use('/api/v1', require('./v1'));
// wire circular model associations (COUPON<->COUPON_ITEM) now that all models are loaded
require('./v1/model/associations');
app.get("/", (req, res) => {
    return res.send(new SuccessResponse(true, `🥰 Welcome to ${process.env.APP_NAME} 🎉`, null));
});

// set port, listen for requests
const PORT = process.env.PORT || 4503;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});