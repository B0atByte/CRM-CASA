const crypto = require('crypto');
const algorithm = 'aes-256-cbc';

const key = crypto.randomBytes(32)

module.exports.encrypt = (text) => {
  var cipher = crypto.createCipher( algorithm, process.env.CRYPTO_KEY);
  var crypted = cipher.update(text, 'utf8', 'hex')
  crypted += cipher.final('hex');
  return crypted
}

module.exports.decrypt = (text) => {
  var deCipher = crypto.createDecipher( algorithm, process.env.CRYPTO_KEY);
  var decrypted = deCipher.update(text, 'hex', 'utf8')
  decrypted += deCipher.final('utf8');
  return decrypted
}