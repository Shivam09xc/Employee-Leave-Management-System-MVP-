const bcrypt = require('bcrypt');
const User = require('../models/User');
const AppError = require('../utils/appError');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');

/**
 * Service to handle user login authentication.
 * Validates email and password, checks active status, generates tokens, and stores refresh hash.
 *
 * @param {string} email - User email address
 * @param {string} password - User plaintext password
 * @returns {Promise<{user: object, accessToken: string, refreshToken: string}>}
 */
const login = async (email, password) => {
  // 1. Check if user exists and include passwordHash for verification
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash +refreshTokenHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  // 2. Check if account is active
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Please contact HR or IT administrator.', 403);
  }

  // 3. Verify password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  // 4. Generate JWT tokens
  const payload = {
    userId: user._id,
    role: user.role,
    employeeId: user.employeeId,
  };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken({ userId: user._id });

  // 5. Hash refresh token and update user record
  const salt = await bcrypt.genSalt(10);
  user.refreshTokenHash = await bcrypt.hash(refreshToken, salt);
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  // Return clean user object without sensitive fields
  const userObj = user.toJSON();

  return {
    user: userObj,
    accessToken,
    refreshToken,
  };
};

/**
 * Service to handle session renewal via refresh token.
 *
 * @param {string} refreshToken - Raw refresh token from cookie or body
 * @returns {Promise<{accessToken: string, refreshToken: string}>}
 */
const refreshSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError('Refresh token missing. Please log in.', 401);
  }

  // 1. Verify token signature and expiration
  const decoded = verifyRefreshToken(refreshToken);

  // 2. Check if user still exists and is active
  const user = await User.findById(decoded.userId).select('+refreshTokenHash');
  if (!user || !user.isActive) {
    throw new AppError('The user belonging to this token no longer exists or is deactivated.', 401);
  }

  // 3. Verify that the refresh token matches the stored hash (prevents reuse of revoked tokens)
  if (!user.refreshTokenHash) {
    throw new AppError('Session invalidated. Please log in again.', 401);
  }
  const isTokenValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!isTokenValid) {
    // Possible token theft or revocation — invalidate session
    user.refreshTokenHash = undefined;
    await user.save({ validateBeforeSave: false });
    throw new AppError('Invalid or expired session. Please log in again.', 401);
  }

  // 4. Issue new token pair (Refresh Token Rotation for enhanced security)
  const payload = {
    userId: user._id,
    role: user.role,
    employeeId: user.employeeId,
  };
  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken({ userId: user._id });

  const salt = await bcrypt.genSalt(10);
  user.refreshTokenHash = await bcrypt.hash(newRefreshToken, salt);
  await user.save({ validateBeforeSave: false });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

/**
 * Service to handle user logout by clearing stored refresh token hash.
 * @param {string} userId - User ID
 */
const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
};

/**
 * Service to register a new employee (Admin or initial setup).
 * @param {object} userData - Employee registration payload
 * @returns {Promise<object>} Created user document
 */
const registerEmployee = async (userData) => {
  // Check if email or employeeId already exists
  const existingUser = await User.findOne({
    $or: [{ email: userData.email.toLowerCase() }, { employeeId: userData.employeeId.toUpperCase() }],
  });

  if (existingUser) {
    const field = existingUser.email === userData.email.toLowerCase() ? 'email' : 'employeeId';
    throw new AppError(`An employee with this ${field} already exists.`, 409);
  }

  // Create new user (password is auto-hashed via pre-save hook)
  const newUser = await User.create({
    employeeId: userData.employeeId,
    firstName: userData.firstName,
    lastName: userData.lastName,
    email: userData.email,
    passwordHash: userData.password, // Hook will hash this
    role: userData.role || 'employee',
    department: userData.department,
    managerId: userData.managerId || null,
  });

  return newUser.toJSON();
};

module.exports = {
  login,
  refreshSession,
  logout,
  registerEmployee,
};
