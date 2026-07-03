const express = require('express');
const authRoutes = require('./authRoutes');
const leaveRoutes = require('./leaveRoutes');
const userRoutes = require('./userRoutes');
const { sendSuccess } = require('../utils/response');

const router = express.Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: API Health Check Endpoint
 *     tags: [System]
 *     responses:
 *       200:
 *         description: API is healthy and running
 */
router.get('/health', (req, res) => {
  return sendSuccess(res, 200, 'Employee Leave Management API is operational.', {
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
  });
});

// Mount authentication routes
router.use('/auth', authRoutes);

// Mount feature routes
router.use('/leaves', leaveRoutes);
router.use('/users', userRoutes);

module.exports = router;
