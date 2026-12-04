module.exports = {
    // Success
    SUCCESS: 200,
    // Bad request (invalid request, missing parameters/payload)
    BAD_REQUEST: 400,
    // Unauthorized
    UNAUTHORIZED: 401,
    // Forbidden
    FORBIDDEN: 403,
    // Not found
    NOT_FOUND: 404,
    // Conflicted data, duplicated data
    DUPLICATED_DATA: 409,
    // Malformed syntax, invalid input data format (email address, mobile no, id card,...)
    MALFORMED_SYNTAX: 422,
    // Access token has expired
    EXPIRED_ACCESS_TOKEN: 464,
    // Access token has been revoked, or is otherwise invalid
    INVALID_ACCESS_TOKEN: 465,
    // Internal error
    INTERNAL_ERROR: 500,
}