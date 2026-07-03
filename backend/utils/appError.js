/**
 * Custom Error class for operational errors (expected errors like validation failure, resource not found, etc.)
 * Distinguishes operational errors from programming/system errors.
 */
class AppError extends Error {
  /**
   * @param {string} message - Error description
   * @param {number} statusCode - HTTP status code (e.g., 400, 401, 403, 404, 422)
   * @param {Array|object} [errors=null] - Additional validation or field-specific errors
   */
  constructor(message, statusCode, errors = null) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.errors = errors;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
