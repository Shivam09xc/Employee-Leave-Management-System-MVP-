const jwt = require('jsonwebtoken');
const config = require('../config/env.config');

/**
 * Generate a short-lived Access Token for API authorization.
 * @param {object} payload - User claims { userId, role, employeeId }
 * @returns {string} Signed JWT string
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn,
    issuer: 'elms-api',
  });
};

/**
 * Generate a long-lived Refresh Token for session persistence.
 * @param {object} payload - User claims { userId }
 * @returns {string} Signed JWT string
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
    issuer: 'elms-api',
  });
};

/**
 * Verify an Access Token and return decoded claims.
 * @param {string} token - Access token string
 * @returns {object} Decoded token claims
 * @throws {JsonWebTokenError|TokenExpiredError} If invalid or expired
 */
const verifyAccessToken = (token) => {
  return jwt.verify(token, config.jwt.accessSecret, {
    issuer: 'elms-api',
  });
};

/**
 * Verify a Refresh Token and return decoded claims.
 * @param {string} token - Refresh token string
 * @returns {object} Decoded token claims
 * @throws {JsonWebTokenError|TokenExpiredError} If invalid or expired
 */
const verifyRefreshToken = (token) => {
  return jwt.verify(token, config.jwt.refreshSecret, {
    issuer: 'elms-api',
  });
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
