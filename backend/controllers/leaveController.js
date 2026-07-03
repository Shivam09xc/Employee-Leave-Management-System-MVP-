const leaveService = require('../services/leaveService');
const LeaveType = require('../models/LeaveType');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

/**
 * @desc    Get all active configurable leave types
 * @route   GET /api/v1/leaves/types
 * @access  Protected (All authenticated users)
 */
const getLeaveTypes = asyncHandler(async (req, res) => {
  const leaveTypes = await LeaveType.find({ isActive: true }).sort({ name: 1 });
  return sendSuccess(res, 200, 'Leave types retrieved successfully.', leaveTypes);
});

/**
 * @desc    Submit a new leave application
 * @route   POST /api/v1/leaves
 * @access  Protected (Employee, Manager, Admin)
 */
const applyLeave = asyncHandler(async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const newRequest = await leaveService.applyLeave(req.user, req.body, clientIp);
  return sendSuccess(res, 201, 'Leave request submitted successfully.', newRequest);
});

/**
 * @desc    Get currently authenticated user's leave application history
 * @route   GET /api/v1/leaves/my-requests
 * @access  Protected
 */
const getMyRequests = asyncHandler(async (req, res) => {
  const result = await leaveService.getMyRequests(req.user.userId, req.query);
  return sendSuccess(res, 200, 'My leave requests retrieved successfully.', result.requests, result.meta);
});

/**
 * @desc    Get currently authenticated user's annual leave balance quotas
 * @route   GET /api/v1/leaves/my-balances
 * @access  Protected
 */
const getMyBalances = asyncHandler(async (req, res) => {
  const year = req.query.year ? parseInt(req.query.year, 10) : new Date().getFullYear();
  const balances = await leaveService.getMyBalances(req.user.userId, year);
  return sendSuccess(res, 200, `Leave balances for year ${year} retrieved successfully.`, balances);
});

/**
 * @desc    Cancel an employee's own pending leave request
 * @route   PATCH /api/v1/leaves/:id/cancel
 * @access  Protected
 */
const cancelLeave = asyncHandler(async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const updatedRequest = await leaveService.cancelLeave(req.user, req.params.id, clientIp);
  return sendSuccess(res, 200, 'Leave request cancelled successfully.', updatedRequest);
});

/**
 * @desc    Get pending and historical leave requests for a manager's direct reports
 * @route   GET /api/v1/leaves/team-requests
 * @access  Protected (Manager, Admin)
 */
const getTeamRequests = asyncHandler(async (req, res) => {
  const result = await leaveService.getTeamRequests(req.user.userId, req.query);
  return sendSuccess(res, 200, 'Team leave requests retrieved successfully.', result.requests, result.meta);
});

/**
 * @desc    Approve a team member's pending leave request
 * @route   PATCH /api/v1/leaves/:id/approve
 * @access  Protected (Manager, Admin)
 */
const approveLeave = asyncHandler(async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const comment = req.body?.managerComment || '';
  const updatedRequest = await leaveService.approveLeave(req.user, req.params.id, comment, clientIp);
  return sendSuccess(res, 200, 'Leave request approved successfully.', updatedRequest);
});

/**
 * @desc    Reject a team member's pending leave request with mandatory comment
 * @route   PATCH /api/v1/leaves/:id/reject
 * @access  Protected (Manager, Admin)
 */
const rejectLeave = asyncHandler(async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const { managerComment } = req.body;
  const updatedRequest = await leaveService.rejectLeave(req.user, req.params.id, managerComment, clientIp);
  return sendSuccess(res, 200, 'Leave request rejected successfully.', updatedRequest);
});

/**
 * @desc    Get all leave requests organization-wide (Admin oversight)
 * @route   GET /api/v1/leaves/all-requests
 * @access  Protected (Admin only)
 */
const getAllRequests = asyncHandler(async (req, res) => {
  const result = await leaveService.getAllRequests(req.query);
  return sendSuccess(res, 200, 'All organization leave requests retrieved successfully.', result.requests, result.meta);
});

module.exports = {
  getLeaveTypes,
  applyLeave,
  getMyRequests,
  getMyBalances,
  cancelLeave,
  getTeamRequests,
  approveLeave,
  rejectLeave,
  getAllRequests,
};
