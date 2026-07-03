const AppError = require('../utils/appError');
const logger = require('../utils/logger');
const { sendError } = require('../utils/response');

/**
 * Global Error Handling Middleware for Express.
 * Catches operational errors, database errors, validation failures, and unexpected system errors.
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.stack = err.stack;

  // Log error for server diagnostics
  logger.error(`${req.method} ${req.originalUrl} - ${error.message}`, {
    stack: error.stack,
    body: req.body,
  });

  // 1. Handle Mongoose Bad ObjectId (CastError)
  if (err.name === 'CastError') {
    const message = `Resource not found. Invalid format for field: ${err.path}`;
    error = new AppError(message, 404);
  }

  // 2. Handle Mongoose Duplicate Key Error (Code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    const message = `Duplicate value '${value}' entered for '${field}'. Please use another value.`;
    error = new AppError(message, 409);
  }

  // 3. Handle Mongoose Schema Validation Error
  if (err.name === 'ValidationError' && !err.errors?.map) {
    const messages = Object.values(err.errors).map((val) => val.message);
    const message = `Database validation failed: ${messages.join('. ')}`;
    error = new AppError(message, 400);
  }

  // 4. Handle Zod Validation Errors (if passed down directly)
  if (err.name === 'ZodError' || err.issues) {
    const issues = err.issues || err.errors || [];
    const validationErrors = issues.map((issue) => ({
      field: issue.path ? issue.path.join('.') : 'unknown',
      message: issue.message,
    }));
    return sendError(res, 422, 'Request validation failed.', validationErrors);
  }

  // 5. Handle JWT Authentication Errors
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid authentication token. Please log in again.', 401);
  }

  if (err.name === 'TokenExpiredError') {
    error = new AppError('Authentication token has expired. Please refresh your session.', 401);
  }

  // Check operational AppError vs system programming error
  const statusCode = error.statusCode || 500;
  const message = error.isOperational ? error.message : 'An unexpected internal server error occurred.';
  const validationErrors = error.errors || null;

  // In development, include stack trace in response if needed, but standard JSON wrapper is preferred
  return sendError(res, statusCode, message, validationErrors);
};

module.exports = errorHandler;
