const crypto = require('crypto');
const LeaveRequest = require('../models/LeaveRequest');
const LeaveBalance = require('../models/LeaveBalance');
const LeaveType = require('../models/LeaveType');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const AppError = require('../utils/appError');
const { calculateWorkingDays } = require('./leaveCalculationService');

/**
 * Generate a unique leave request reference number (e.g., LR-2026-8A3F).
 */
const generateRequestNumber = () => {
  const year = new Date().getFullYear();
  const randomHex = crypto.randomBytes(2).toString('hex').toUpperCase();
  const timestampPart = Date.now().toString().slice(-4);
  return `LR-${year}-${timestampPart}-${randomHex}`;
};

/**
 * Service to submit a new leave application.
 * Calculates net working days, validates balance quotas, locks pending days, and creates audit trail.
 *
 * @param {object} user - Authenticated user payload { userId, role, managerId }
 * @param {object} leaveData - { leaveTypeId, startDate, endDate, reason, attachmentUrl }
 * @param {string} [ipAddress='127.0.0.1'] - Client IP address for audit logging
 * @returns {Promise<object>} Created leave request document
 */
const applyLeave = async (user, leaveData, ipAddress = '127.0.0.1') => {
  const currentYear = new Date(leaveData.startDate).getFullYear();

  // 1. Validate Leave Type exists and is active
  const leaveType = await LeaveType.findById(leaveData.leaveTypeId);
  if (!leaveType || !leaveType.isActive) {
    throw new AppError('The selected leave type is invalid or inactive.', 400);
  }

  // 2. Check if documentation/attachment is required by policy
  if (leaveType.requiresAttachment && !leaveData.attachmentUrl) {
    throw new AppError(`Policy requires supporting documentation/attachment for ${leaveType.name}.`, 400);
  }

  // 3. Calculate net working days (excluding weekends & holidays)
  const totalWorkingDays = calculateWorkingDays(leaveData.startDate, leaveData.endDate);
  if (totalWorkingDays <= 0) {
    throw new AppError('The selected date range contains only weekends or company holidays. No leave required.', 400);
  }

  // 4. Retrieve or initialize employee's Leave Balance for the year
  let balance = await LeaveBalance.findOne({
    userId: user.userId,
    leaveTypeId: leaveType._id,
    year: currentYear,
  });

  if (!balance) {
    // If balance record doesn't exist for this year, create default allocation
    balance = await LeaveBalance.create({
      userId: user.userId,
      leaveTypeId: leaveType._id,
      year: currentYear,
      totalAllocated: leaveType.defaultDays,
      used: 0,
      pending: 0,
    });
  }

  // 5. If leave is paid, verify available balance quota
  if (leaveType.isPaid && balance.available < totalWorkingDays) {
    throw new AppError(
      `Insufficient leave balance. You requested ${totalWorkingDays} days, but only have ${balance.available} days available for ${leaveType.name}.`,
      400
    );
  }

  // 6. Determine assigned reviewing manager (if user has no manager e.g. CEO/Admin, set to admin or self)
  let assignedManagerId = user.managerId;
  if (!assignedManagerId) {
    // Find a top-level admin to assign the request to if managerId is null
    const topAdmin = await User.findOne({ role: 'admin' });
    assignedManagerId = topAdmin ? topAdmin._id : user.userId;
  }

  // 7. Lock pending days in balance
  balance.pending += totalWorkingDays;
  await balance.save();

  // 8. Create Leave Request record
  const newRequest = await LeaveRequest.create({
    requestNumber: generateRequestNumber(),
    userId: user.userId,
    leaveTypeId: leaveType._id,
    startDate: leaveData.startDate,
    endDate: leaveData.endDate,
    totalWorkingDays,
    reason: leaveData.reason,
    status: 'pending',
    attachmentUrl: leaveData.attachmentUrl || null,
    managerId: assignedManagerId,
  });

  // 9. Record immutable Audit Log
  await AuditLog.create({
    userId: user.userId,
    action: 'LEAVE_APPLIED',
    entity: 'LeaveRequest',
    entityId: newRequest._id,
    details: {
      requestNumber: newRequest.requestNumber,
      leaveType: leaveType.name,
      totalWorkingDays,
      startDate: leaveData.startDate,
      endDate: leaveData.endDate,
    },
    ipAddress,
  });

  return newRequest.populate('leaveTypeId', 'name code isPaid');
};

/**
 * Service for a manager or admin to approve a pending leave request.
 * Moves days from pending to used quota and records audit log.
 *
 * @param {object} reviewer - Authenticated manager/admin user { userId, role }
 * @param {string} requestId - LeaveRequest ObjectId
 * @param {string} [managerComment] - Optional review feedback
 * @param {string} [ipAddress='127.0.0.1'] - Client IP
 * @returns {Promise<object>} Updated leave request document
 */
const approveLeave = async (reviewer, requestId, managerComment = '', ipAddress = '127.0.0.1') => {
  const request = await LeaveRequest.findById(requestId).populate('leaveTypeId');
  if (!request) {
    throw new AppError('Leave request not found.', 404);
  }

  if (request.status !== 'pending') {
    throw new AppError(`Cannot approve request. It is currently in '${request.status}' state.`, 400);
  }

  // Check authorization: reviewer must be the assigned manager or an admin
  const isAssignedManager = request.managerId && request.managerId.toString() === reviewer.userId.toString();
  const isAdmin = reviewer.role === 'admin';

  if (!isAssignedManager && !isAdmin) {
    throw new AppError('You are not authorized to approve this leave request.', 403);
  }

  // Find employee's leave balance
  const year = new Date(request.startDate).getFullYear();
  const balance = await LeaveBalance.findOne({
    userId: request.userId,
    leaveTypeId: request.leaveTypeId._id,
    year,
  });

  if (!balance) {
    throw new AppError('Associated leave balance record not found.', 404);
  }

  // Deduct from pending and add to used
  balance.pending = Math.max(0, balance.pending - request.totalWorkingDays);
  balance.used += request.totalWorkingDays;
  await balance.save();

  // Update request state
  request.status = 'approved';
  request.managerComment = managerComment;
  request.reviewedAt = new Date();
  request.managerId = reviewer.userId; // Record exact actor who approved
  await request.save();

  // Record Audit Log
  await AuditLog.create({
    userId: reviewer.userId,
    action: 'LEAVE_APPROVED',
    entity: 'LeaveRequest',
    entityId: request._id,
    details: {
      requestNumber: request.requestNumber,
      applicantId: request.userId,
      totalWorkingDays: request.totalWorkingDays,
      comment: managerComment,
    },
    ipAddress,
  });

  return request;
};

/**
 * Service for a manager or admin to reject a pending leave request.
 * Releases locked pending days back to available balance and requires mandatory comment.
 *
 * @param {object} reviewer - Authenticated manager/admin user { userId, role }
 * @param {string} requestId - LeaveRequest ObjectId
 * @param {string} managerComment - Mandatory rejection reason
 * @param {string} [ipAddress='127.0.0.1'] - Client IP
 * @returns {Promise<object>} Updated leave request document
 */
const rejectLeave = async (reviewer, requestId, managerComment, ipAddress = '127.0.0.1') => {
  if (!managerComment || !managerComment.trim()) {
    throw new AppError('A clear comment/reason is mandatory when rejecting a leave request.', 400);
  }

  const request = await LeaveRequest.findById(requestId).populate('leaveTypeId');
  if (!request) {
    throw new AppError('Leave request not found.', 404);
  }

  if (request.status !== 'pending') {
    throw new AppError(`Cannot reject request. It is currently in '${request.status}' state.`, 400);
  }

  const isAssignedManager = request.managerId && request.managerId.toString() === reviewer.userId.toString();
  const isAdmin = reviewer.role === 'admin';

  if (!isAssignedManager && !isAdmin) {
    throw new AppError('You are not authorized to reject this leave request.', 403);
  }

  const year = new Date(request.startDate).getFullYear();
  const balance = await LeaveBalance.findOne({
    userId: request.userId,
    leaveTypeId: request.leaveTypeId._id,
    year,
  });

  if (balance) {
    // Release locked pending quota back to available
    balance.pending = Math.max(0, balance.pending - request.totalWorkingDays);
    await balance.save();
  }

  request.status = 'rejected';
  request.managerComment = managerComment;
  request.reviewedAt = new Date();
  request.managerId = reviewer.userId;
  await request.save();

  await AuditLog.create({
    userId: reviewer.userId,
    action: 'LEAVE_REJECTED',
    entity: 'LeaveRequest',
    entityId: request._id,
    details: {
      requestNumber: request.requestNumber,
      applicantId: request.userId,
      totalWorkingDays: request.totalWorkingDays,
      reason: managerComment,
    },
    ipAddress,
  });

  return request;
};

/**
 * Service for an employee to cancel their own pending leave request.
 * Releases locked pending balance and updates status.
 *
 * @param {object} user - Authenticated user { userId, role }
 * @param {string} requestId - LeaveRequest ObjectId
 * @param {string} [ipAddress='127.0.0.1'] - Client IP
 * @returns {Promise<object>} Updated leave request document
 */
const cancelLeave = async (user, requestId, ipAddress = '127.0.0.1') => {
  const request = await LeaveRequest.findById(requestId).populate('leaveTypeId');
  if (!request) {
    throw new AppError('Leave request not found.', 404);
  }

  // Ensure employee owns the request or actor is admin
  if (request.userId.toString() !== user.userId.toString() && user.role !== 'admin') {
    throw new AppError('You are not authorized to cancel this leave request.', 403);
  }

  if (request.status !== 'pending') {
    throw new AppError(`Only pending leave requests can be cancelled. This request is currently '${request.status}'.`, 400);
  }

  const year = new Date(request.startDate).getFullYear();
  const balance = await LeaveBalance.findOne({
    userId: request.userId,
    leaveTypeId: request.leaveTypeId._id,
    year,
  });

  if (balance) {
    balance.pending = Math.max(0, balance.pending - request.totalWorkingDays);
    await balance.save();
  }

  request.status = 'cancelled';
  await request.save();

  await AuditLog.create({
    userId: user.userId,
    action: 'LEAVE_CANCELLED',
    entity: 'LeaveRequest',
    entityId: request._id,
    details: {
      requestNumber: request.requestNumber,
      totalWorkingDays: request.totalWorkingDays,
    },
    ipAddress,
  });

  return request;
};

/**
 * Retrieve paginated leave request history for an employee.
 */
const getMyRequests = async (userId, query = {}) => {
  const page = parseInt(query.page, 10) || 1;
  const limit = parseInt(query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const filter = { userId };
  if (query.status) {
    filter.status = query.status;
  }

  const [requests, total] = await Promise.all([
    LeaveRequest.find(filter)
      .populate('leaveTypeId', 'name code isPaid')
      .populate('managerId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    LeaveRequest.countDocuments(filter),
  ]);

  return {
    requests,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Retrieve employee's leave balance quotas for a specific year.
 */
const getMyBalances = async (userId, year = new Date().getFullYear()) => {
  const balances = await LeaveBalance.find({ userId, year }).populate('leaveTypeId', 'name code defaultDays isPaid');
  return balances;
};

/**
 * Retrieve pending and historical leave requests for direct reports of a manager.
 */
const getTeamRequests = async (managerId, query = {}) => {
  const page = parseInt(query.page, 10) || 1;
  const limit = parseInt(query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  // Find all employees reporting to this manager
  const teamMembers = await User.find({ managerId }).select('_id');
  const teamUserIds = teamMembers.map((m) => m._id);

  // Filter requests belonging to direct reports OR directly assigned to this managerId
  const filter = {
    $or: [{ userId: { $in: teamUserIds } }, { managerId }],
  };

  if (query.status) {
    filter.status = query.status;
  }

  const [requests, total] = await Promise.all([
    LeaveRequest.find(filter)
      .populate('userId', 'employeeId firstName lastName email department')
      .populate('leaveTypeId', 'name code isPaid')
      .sort({ status: 1, createdAt: -1 }) // Pending sorted first
      .skip(skip)
      .limit(limit),
    LeaveRequest.countDocuments(filter),
  ]);

  return {
    requests,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Retrieve organization-wide leave requests for Admin oversight.
 */
const getAllRequests = async (query = {}) => {
  const page = parseInt(query.page, 10) || 1;
  const limit = parseInt(query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.userId) filter.userId = query.userId;

  const [requests, total] = await Promise.all([
    LeaveRequest.find(filter)
      .populate('userId', 'employeeId firstName lastName email department')
      .populate('leaveTypeId', 'name code isPaid')
      .populate('managerId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    LeaveRequest.countDocuments(filter),
  ]);

  return {
    requests,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

module.exports = {
  applyLeave,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getMyRequests,
  getMyBalances,
  getTeamRequests,
  getAllRequests,
};
