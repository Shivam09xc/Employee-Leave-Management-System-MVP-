const express = require('express');
const leaveController = require('../controllers/leaveController');
const authenticate = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const {
  applyLeaveSchema,
  approveLeaveSchema,
  rejectLeaveSchema,
  requestIdParamSchema,
  queryLeaveSchema,
} = require('../validators/leaveValidator');

const router = express.Router();

// All leave endpoints require authentication
router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Leaves
 *   description: Leave application submission, balance quotas, team reviews, and workflow approvals
 */

/**
 * @swagger
 * /leaves/types:
 *   get:
 *     summary: Retrieve all active leave types
 *     tags: [Leaves]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of active leave types returned
 */
router.get('/types', leaveController.getLeaveTypes);

/**
 * @swagger
 * /leaves:
 *   post:
 *     summary: Submit a new leave application
 *     tags: [Leaves]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [leaveTypeId, startDate, endDate, reason]
 *             properties:
 *               leaveTypeId:
 *                 type: string
 *                 example: 65b000000000000000000001
 *               startDate:
 *                 type: string
 *                 format: date
 *                 example: 2026-08-10
 *               endDate:
 *                 type: string
 *                 format: date
 *                 example: 2026-08-14
 *               reason:
 *                 type: string
 *                 example: Annual family summer vacation
 *               attachmentUrl:
 *                 type: string
 *                 example: https://storage.company.com/certs/med-102.pdf
 *     responses:
 *       201:
 *         description: Leave request submitted and quota locked
 *       400:
 *         description: Insufficient balance or invalid date range
 */
router.post('/', validateRequest(applyLeaveSchema), leaveController.applyLeave);

/**
 * @swagger
 * /leaves/my-requests:
 *   get:
 *     summary: Get authenticated user's leave application history
 *     tags: [Leaves]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected, cancelled]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Paginated user leave history returned
 */
router.get('/my-requests', validateRequest(queryLeaveSchema), leaveController.getMyRequests);

/**
 * @swagger
 * /leaves/my-balances:
 *   get:
 *     summary: Get authenticated user's annual leave balances
 *     tags: [Leaves]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *           example: 2026
 *     responses:
 *       200:
 *         description: List of annual leave balances returned
 */
router.get('/my-balances', validateRequest(queryLeaveSchema), leaveController.getMyBalances);

/**
 * @swagger
 * /leaves/{id}/cancel:
 *   patch:
 *     summary: Cancel own pending leave request
 *     tags: [Leaves]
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
 *         description: Request cancelled and locked quota restored
 *       400:
 *         description: Only pending requests can be cancelled
 */
router.patch('/:id/cancel', validateRequest(requestIdParamSchema), leaveController.cancelLeave);

/**
 * @swagger
 * /leaves/team-requests:
 *   get:
 *     summary: Get leave requests for direct reports of the manager
 *     tags: [Leaves]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of team leave requests returned
 */
router.get('/team-requests', authorize('manager', 'admin'), validateRequest(queryLeaveSchema), leaveController.getTeamRequests);

/**
 * @swagger
 * /leaves/{id}/approve:
 *   patch:
 *     summary: Approve a subordinate's pending leave request
 *     tags: [Leaves]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               managerComment:
 *                 type: string
 *                 example: Enjoy your vacation!
 *     responses:
 *       200:
 *         description: Request approved and balance quota deducted
 *       403:
 *         description: Unauthorized reviewer
 */
router.patch('/:id/approve', authorize('manager', 'admin'), validateRequest(approveLeaveSchema), leaveController.approveLeave);

/**
 * @swagger
 * /leaves/{id}/reject:
 *   patch:
 *     summary: Reject a subordinate's pending leave request with mandatory comment
 *     tags: [Leaves]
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
 *             required: [managerComment]
 *             properties:
 *               managerComment:
 *                 type: string
 *                 example: Critical project release scheduled during this period. Please reschedule.
 *     responses:
 *       200:
 *         description: Request rejected and locked quota restored
 *       400:
 *         description: Mandatory reason missing
 */
router.patch('/:id/reject', authorize('manager', 'admin'), validateRequest(rejectLeaveSchema), leaveController.rejectLeave);

/**
 * @swagger
 * /leaves/all-requests:
 *   get:
 *     summary: Get all organization-wide leave requests (Admin only)
 *     tags: [Leaves]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all leave requests returned
 */
router.get('/all-requests', authorize('admin'), validateRequest(queryLeaveSchema), leaveController.getAllRequests);

module.exports = router;
