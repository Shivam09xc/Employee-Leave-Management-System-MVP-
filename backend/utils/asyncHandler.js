/**
 * Wraps asynchronous controller functions to handle exceptions automatically.
 * Eliminates the need for repetitive try-catch blocks in route controllers.
 * 
 * @param {Function} fn - Async Express controller function (req, res, next)
 * @returns {Function} Express route middleware
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
