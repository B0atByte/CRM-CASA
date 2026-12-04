require( 'dotenv' ).config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { SuccessResponse } = require('./v1/common/response');

const app = express();

var corsOptions = {
  origin: "*"
};

app.use(cors(corsOptions));

// parse requests of content-type - application/json
app.use(express.json());

// parse requests of content-type - application/x-www-form-urlencoded
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1', require('./v1'));
app.get("/", (req, res) => {
    return res.send(new SuccessResponse(true, `🥰 Welcome to ${process.env.APP_NAME} 🎉`, null));
});

// set port, listen for requests
const PORT = process.env.PORT || 4501;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});