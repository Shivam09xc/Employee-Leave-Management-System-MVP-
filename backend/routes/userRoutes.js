const express = require('express');
const userController = require('../controllers/userController');
const authenticate = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { queryUserSchema, updateUserStatusSchema } = require('../validators/userValidator');

const router = express.Router();

// All user endpoints require authentication
router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Employee directory, profile management, and account status administration
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get paginated list of employees
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [employee, manager, admin]
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List of employees returned
 */
router.get('/', authorize('manager', 'admin'), validateRequest(queryUserSchema), userController.getEmployees);

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get employee profile by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Employee profile returned
 *       404:
 *         description: Employee not found
 */
router.get('/:id', userController.getEmployeeById);

/**
 * @swagger
 * /users/{id}/status:
 *   patch:
 *     summary: Activate or deactivate an employee account (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [isActive]
 *             properties:
 *               isActive:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: Employee status updated
 *       403:
 *         description: Admin authorization required
 */
router.patch('/:id/status', authorize('admin'), validateRequest(updateUserStatusSchema), userController.updateEmployeeStatus);

module.exports = router;
