const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const config = require('../config/env.config');

/**
 * Cookie configuration for Refresh Token.
 * Prevents XSS via httpOnly and enforces SameSite strictness.
 */
const getRefreshTokenCookieOptions = () => ({
  httpOnly: true,
  secure: config.env === 'production', // Send only over HTTPS in production
  sameSite: config.env === 'production' ? 'strict' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  path: '/',
});

/**
 * @desc    Log in user and issue JWT Access + Refresh Tokens
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await authService.login(email, password);

  // Set HTTP-only cookie for refresh token
  res.cookie('refreshToken', refreshToken, getRefreshTokenCookieOptions());

  // Return access token and user payload in JSON response
  return sendSuccess(res, 200, 'Authentication successful.', {
    user,
    accessToken,
  });
});

/**
 * @desc    Refresh session using HTTP-Only Refresh Token Cookie
 * @route   POST /api/v1/auth/refresh
 * @access  Public (with valid refresh cookie)
 */
const refresh = asyncHandler(async (req, res) => {
  // Check cookie first, fallback to request body (useful for Postman testing or mobile apps)
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  const { accessToken, refreshToken } = await authService.refreshSession(token);

  // Rotate cookie with new refresh token
  res.cookie('refreshToken', refreshToken, getRefreshTokenCookieOptions());

  return sendSuccess(res, 200, 'Session refreshed successfully.', {
    accessToken,
  });
});

/**
 * @desc    Log out user and clear refresh token cookie
 * @route   POST /api/v1/auth/logout
 * @access  Protected
 */
const logout = asyncHandler(async (req, res) => {
  if (req.user && req.user.userId) {
    await authService.logout(req.user.userId);
  }

  // Clear cookie
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: config.env === 'production',
    sameSite: config.env === 'production' ? 'strict' : 'lax',
    path: '/',
  });

  return sendSuccess(res, 200, 'Logged out successfully.');
});

/**
 * @desc    Get currently authenticated user profile
 * @route   GET /api/v1/auth/me
 * @access  Protected
 */
const getMe = asyncHandler(async (req, res) => {
  // req.user is attached by authMiddleware after validating JWT
  return sendSuccess(res, 200, 'User profile retrieved successfully.', {
    user: req.user,
  });
});

/**
 * @desc    Register a new employee (Admin only or initial setup)
 * @route   POST /api/v1/auth/register
 * @access  Public (for MVP setup) / Admin Protected
 */
const register = asyncHandler(async (req, res) => {
  const newUser = await authService.registerEmployee(req.body);
  return sendSuccess(res, 201, 'Employee registered successfully.', {
    user: newUser,
  });
});

module.exports = {
  login,
  refresh,
  logout,
  getMe,
  register,
};
