const AppError = require('../utils/appError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../utils/jwt');
const User = require('../models/User');

/**
 * Express Middleware to verify JWT Access Token from Authorization Bearer header.
 * Attaches authenticated user object to req.user.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  // 1. Extract token from header
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('Authentication required. Please log in to access this resource.', 401));
  }

  try {
    // 2. Verify token signature and expiration
    const decoded = verifyAccessToken(token);

    // 3. Check if user still exists in database and is active
    const currentUser = await User.findById(decoded.userId);
    if (!currentUser) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    if (!currentUser.isActive) {
      return next(new AppError('Your account has been deactivated. Access denied.', 403));
    }

    // 4. Attach user to request object for downstream controllers
    req.user = {
      userId: currentUser._id,
      employeeId: currentUser.employeeId,
      email: currentUser.email,
      firstName: currentUser.firstName,
      lastName: currentUser.lastName,
      role: currentUser.role,
      department: currentUser.department,
      managerId: currentUser.managerId,
    };

    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Access token has expired. Please refresh your session.', 401));
    }
    return next(new AppError('Invalid authentication token.', 401));
  }
});

module.exports = authenticate;
