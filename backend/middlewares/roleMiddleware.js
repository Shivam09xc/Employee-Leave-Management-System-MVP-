const AppError = require('../utils/appError');

/**
 * Factory function to create an RBAC authorization middleware.
 * Must be executed AFTER authenticate middleware.
 *
 * @param {...string} allowedRoles - Permitted user roles (e.g., 'manager', 'admin')
 * @returns {Function} Express middleware
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new AppError('User role not identified. Authentication required.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. This resource requires one of the following roles: [${allowedRoles.join(', ')}]. Your role is '${req.user.role}'.`,
          403
        )
      );
    }

    return next();
  };
};

module.exports = authorize;
