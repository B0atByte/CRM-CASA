const { SuccessResponse, InternalErrorResponse } = require("../common/response");

module.exports.get_profile = async (req, res) => {
  try {
    
    
    return res.send(new SuccessResponse(true, 'jpoint get profile success', null))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.register = async (req, res) => {
  try {

    // {
    //   "email": "tK@gmail.com", // Unique
    //   "firstName": "Treeukon",
    //   "lastName": "Buaklee",
    //   "telephone": "0968707175", // Unique
    //   "gender": "Female",
    //   "nationality": "Thai",
    //   "dateOfBirth": "2022-01-01",
    //   "identityCardNumber": "4657074598604", // Unique
    //   "passportNumber": "CBC123458", // Unique
    //   "newsletterConsent": true,
    //   "termsAndConditionsConsent": true
    // }
    
    return res.send(new SuccessResponse(true, 'jpoint register success', null))
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}