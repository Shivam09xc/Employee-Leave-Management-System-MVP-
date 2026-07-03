/**
 * Standardized API response formatters to maintain predictability across all endpoints.
 */

/**
 * Send a standardized success response.
 * @param {object} res - Express response object
 * @param {number} statusCode - HTTP status code (default 200)
 * @param {string} message - Success message
 * @param {object|Array} [data=null] - Payload data
 * @param {object} [meta=null] - Pagination or metadata
 */
const sendSuccess = (res, statusCode = 200, message = 'Success', data = null, meta = null) => {
  const responsePayload = {
    success: true,
    statusCode,
    message,
    timestamp: new Date().toISOString(),
  };

  if (data !== null) {
    responsePayload.data = data;
  }

  if (meta !== null) {
    responsePayload.meta = meta;
  }

  return res.status(statusCode).json(responsePayload);
};

/**
 * Send a standardized error response.
 * @param {object} res - Express response object
 * @param {number} statusCode - HTTP status code (default 500)
 * @param {string} message - Error message
 * @param {Array|object} [errors=null] - Detailed field errors (e.g. Zod validation errors)
 */
const sendError = (res, statusCode = 500, message = 'Internal Server Error', errors = null) => {
  const responsePayload = {
    success: false,
    statusCode,
    error: statusCode >= 500 ? 'ServerError' : 'ClientError',
    message,
    timestamp: new Date().toISOString(),
  };

  if (errors !== null) {
    responsePayload.validationErrors = errors;
  }

  return res.status(statusCode).json(responsePayload);
};

module.exports = {
  sendSuccess,
  sendError,
};
