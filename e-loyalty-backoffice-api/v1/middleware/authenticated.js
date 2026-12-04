const jwt = require('jsonwebtoken');
var jwtConfig = require('../config/jwt');

module.exports = {
    validateToken: (req, res, next) => {
      const authorizationHeaader = req.headers.authorization;
      let result;
      if (authorizationHeaader) {
        const token = req.headers.authorization.split(' ')[1]; // Bearer <token>
        const options = {
          expiresIn: jwtConfig.expire
        }; 
        try {
          // verify makes sure that the token hasn't expired and has been issued by us
          result = jwt.verify(token, jwtConfig.secret, options);
          // Let's pass back the decoded token to the request object
          req.decoded = result;
          // We call next to pass execution to the subsequent middleware
          next();
        } catch (err) {
          // Throw an error just in case anything goes wrong with verification
          throw new Error(err);
        }
      } else {
        result = { 
          error: `Authentication error. Token required.`,
          status: 401
        };
        res.status(401).send(result);
      }
    },
    permission: (req, res) => {
      const token = req.header('x-auth-header');if (!token) return res.status(401).send('Access Denied: No Token Provided!');
    try {
      const decoded = jwt.verify(token, "secretkey");if(role[decoded.role].find(function(url){ return url==req.baseUrl})){req.user=decoded
      next();
      }
      else
      return res.status(401).send('Access Denied: You dont have correct privilege to perform this operation');
      }
      catch (ex) {
      res.status(401).send('Invalid Token')
      }
    }
  };

