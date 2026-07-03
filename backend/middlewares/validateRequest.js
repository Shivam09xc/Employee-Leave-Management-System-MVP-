const AppError = require('../utils/appError');

/**
 * Middleware wrapper to validate request payloads (body, query, params) against Zod schemas.
 *
 * @param {object} schema - Zod schema object with optional body, query, and params shapes
 * @returns {Function} Express middleware
 */
const validateRequest = (schema) => async (req, res, next) => {
  try {
    const parsed = await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    // Re-assign validated and sanitized data back to req object
    if (parsed.body) req.body = parsed.body;
    if (parsed.query) req.query = parsed.query;
    if (parsed.params) req.params = parsed.params;

    return next();
  } catch (error) {
    if (error.name === 'ZodError' || error.issues) {
      const issues = error.issues || error.errors || [];
      const validationErrors = issues.map((issue) => {
        // Remove the top-level 'body', 'query', or 'params' from path for cleaner client feedback
        const pathArray = issue.path ? [...issue.path] : [];
        if (['body', 'query', 'params'].includes(pathArray[0])) {
          pathArray.shift();
        }
        return {
          field: pathArray.length > 0 ? pathArray.join('.') : 'payload',
          message: issue.message,
        };
      });

      return next(new AppError('Request validation failed.', 422, validationErrors));
    }
    return next(error);
  }
};

module.exports = validateRequest;
