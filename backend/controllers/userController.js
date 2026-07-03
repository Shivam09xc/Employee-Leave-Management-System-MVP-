const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const { sendSuccess } = require('../utils/response');

/**
 * @desc    Get paginated list of employees (with optional filtering by role/department)
 * @route   GET /api/v1/users
 * @access  Protected (Manager, Admin)
 */
const getEmployees = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.department) filter.department = new RegExp(req.query.department, 'i');
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';

  // If reviewer is a manager (not admin), limit list to direct reports or department for team coordination
  if (req.user.role === 'manager' && !req.query.role) {
    filter.$or = [{ managerId: req.user.userId }, { _id: req.user.userId }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .populate('managerId', 'firstName lastName email employeeId')
      .sort({ employeeId: 1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Employees retrieved successfully.', users, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

/**
 * @desc    Get single employee profile by ID
 * @route   GET /api/v1/users/:id
 * @access  Protected (Manager, Admin, or self)
 */
const getEmployeeById = asyncHandler(async (req, res) => {
  const targetId = req.params.id;

  // Ensure user is requesting own profile or has manager/admin permissions
  if (req.user.userId.toString() !== targetId && req.user.role === 'employee') {
    throw new AppError('You are not authorized to view this employee profile.', 403);
  }

  const user = await User.findById(targetId).populate('managerId', 'firstName lastName email employeeId department');
  if (!user) {
    throw new AppError('Employee not found.', 404);
  }

  return sendSuccess(res, 200, 'Employee profile retrieved successfully.', user);
});

/**
 * @desc    Activate or deactivate an employee account
 * @route   PATCH /api/v1/users/:id/status
 * @access  Protected (Admin only)
 */
const updateEmployeeStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  const targetId = req.params.id;

  if (req.user.userId.toString() === targetId) {
    throw new AppError('Admins cannot deactivate their own accounts.', 400);
  }

  const user = await User.findByIdAndUpdate(
    targetId,
    { isActive },
    { new: true, runValidators: true }
  ).populate('managerId', 'firstName lastName email');

  if (!user) {
    throw new AppError('Employee not found.', 404);
  }

  return sendSuccess(res, 200, `Employee account status updated to ${isActive ? 'Active' : 'Inactive'}.`, user);
});

module.exports = {
  getEmployees,
  getEmployeeById,
  updateEmployeeStatus,
};
