const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const ADMIN = require('../model/admin');
const ADMIN_ACCESS = require('../model/admin_access');

module.exports.auth = (req, res, next) => {
  console.log('auth');
  try {
    let { authorization } = req.headers
    console.log('auth authorization',authorization);

    if (!authorization) {
      return res.send(new ErrorResponse(false, 401, 'Unauthorized', null))
    }

    const decoded = jwt.verify(authorization.substring(7), process.env.JWT_TOKEN)
    console.log('auth decoded',decoded);
    let subject = +decoded.sub
    if (isNaN(subject)) return res.send(new ErrorResponse(false, 401, 'Unauthorized', null))
    console.log('auth req.from',req.from);

    req.user = subject

    // if (req.from === 'admin' && decoded.role) {
    //   req.admin = subject
    //   req.role = decoded.role
    //   req.user = null
    // } else if (!decoded.admin) {
    //   req.admin = null
    //   req.user = subject
    // } else {
    //   console.log('else');
    // }
    next();
  } catch (error) {
    console.log(error);
    return new InternalErrorResponse(false, error);
  }
}

exports.login = async (req,res) => {
  console.log('login');
  console.log('login',req.body);
  try {
    const { username, password } = req.body

    let access_token
    if (!username || !password) return res.send(new ErrorResponse(false, 400, 'user and pass is required', null))
    // if (req.from === 'admin' && user && pass) {
    let admin = await ADMIN.findOne({
      // attributes: ['id', 'pass', 'role', 'active'],
      where: { USERNAME: username },
      include: []
    })

    console.log(JSON.parse(JSON.stringify(admin)));

    if (!admin) return res.send(new ErrorResponse(false, 401, 'user and pass are mismatch', null))
    if (!bcrypt.compareSync(password, admin.PASSWORD)) return res.send(new ErrorResponse(false, 401, 'user and pass are mismatch', null))
    if (!admin.ACTIVE) return res.send(new ErrorResponse(false, 403, 'banned', null))

    await ADMIN_ACCESS.create({ CREATED_BY: admin.USER_ID })
    await ADMIN.update({ accessed_at: new Date() }, {
      where: { USER_ID: admin.USER_ID },
    })

    access_token = jwt.sign({ sub: admin.USER_ID, role: admin.ROLE }, process.env.JWT_TOKEN, { expiresIn: 24 * 60 * 60 })

    console.log(req.body);
    return res.send(new SuccessResponse(true, 'success', { access_token }));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
}

exports.token = async (req, res) => {
  console.log('token');
  try {
    let { refreshToken, username, password, latitude, longtitude } = req.body

    let accessToken
    if (!username || !password) return res.send(new ErrorResponse(false, 400, 'user and pass is required', null))
    // if (req.from === 'admin' && user && pass) {
    let admin = await Admins.findOne({
      // attributes: ['id', 'pass', 'role', 'active'],
      where: { username },
    })

    console.log(JSON.parse(JSON.stringify(admin)));

    if (!admin) return res.send(new ErrorResponse(false, 401, 'user and pass are mismatch', null))
    if (!bcrypt.compareSync(password, admin.password)) return res.send(new ErrorResponse(false, 401, 'user and pass are mismatch', null))
    if (!admin.active) return res.send(new ErrorResponse(false, 403, 'banned', null))

    await AdminsAccess.create({ created_by: admin.id })
    await Admins.update({ accessed_at: new Date() }, {
      where: { id: admin.id },
    })

    accessToken = jwt.sign({ sub: admin.id, role: admin.role }, process.env.JWT_TOKEN, { expiresIn: 24 * 60 * 60 })
    // } else {
    //   if (typeof refreshToken !== 'string') throw createError(400, 'refreshToken')
    //   if (typeof latitude !== 'string') throw createError(400, 'latitude')
    //   if (typeof longtitude !== 'string') throw createError(400, 'longtitude')
    //   let user = await validateRefreshToken(refreshToken)
    //   await TokenAccess.create({ ip: req.from, latitude, longtitude, createdById: user })
    //   accessToken = jwt.sign({ sub: user }, process.env.JWT_TOKEN, { expiresIn: 60 * 60 })
    // }

    console.log(req.body);
    return res.send(new SuccessResponse(true, 'success', { accessToken }));
  } catch (error) {
    console.log(error);
    return res.send(new InternalErrorResponse(false, error));
  }
}