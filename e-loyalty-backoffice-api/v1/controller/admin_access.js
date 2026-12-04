const bcrypt = require('bcryptjs')
const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const { synced } = require("../config/connect");
const Admins = require("../model/admin");
const AdminsAccess = require('../model/admin_access');


module.exports.find_all = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)

    let admins_access = await AdminsAccess.findAll({
      // attributes: ['id', 'user', 'firstName', 'lastName', 'role', 'active', 'accessedAt'],
      // order: [['accessedAt', 'DESC']],
    })

    return res.send(new SuccessResponse(true, 'success', admins_access));
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}