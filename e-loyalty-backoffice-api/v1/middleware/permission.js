const jwt = require('jsonwebtoken');
var jwtConfig = require('./../config/jwt');
var userModel = require('./../model/user.model')

module.exports.auth =  (key = '', valueArr = []) => {

  return async (req, res, next) => {
    
    const authorizationHeaader = req.headers.authorization;
    if (!authorizationHeaader) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    const token = req.headers.authorization.split(' ')[1]; // Bearer <token>

    let result;

    try {
      result = jwt.verify(token, jwtConfig.secret);      
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Authorize failed'
      });
    }
    
    req.user = result;
    
    if (result.role == 'admin' || result.role =='rent' || result.role =='tdr') {
      return next();
    }
    
    let proove_counter = 0;

    let user = await userModel.findOne({ _id: req.user.id });
    

    if ( !user ) {
      return res.status(401).json({
        success: false,
        message: 'Wrong account'
      });
    }

    if ( !user.active ) {
      return res.status(401).json({
        success: false,
        message: `Can't access because your account has been suspended.`
      });
    }


    for (let i=0;i<valueArr.length;i++) {

      if ( typeof(user.permission[key]) != "undefined" ) {
        if ( typeof(user.permission[key][valueArr[i]]) != "undefined" ) {
          if ( user.permission[key][valueArr[i]] )
            proove_counter++; 
        }
      }


    }
      
    if ( proove_counter != valueArr.length ) { 
      return res.status(200).json({
        success: false,
        message: 'Permission denied.'
      });
    }

    return next();

  }

}

function sizeObject (obj) {
  var size = 0, key;
  for (key in obj) {
      if (obj.hasOwnProperty(key)) size++;
  }
  return size;
};