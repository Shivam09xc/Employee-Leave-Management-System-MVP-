const mongoose = require('mongoose');
const config = require('../config/env.config');
const User = require('../models/User');
const LeaveType = require('../models/LeaveType');
const LeaveBalance = require('../models/LeaveBalance');
const LeaveRequest = require('../models/LeaveRequest');
const AuditLog = require('../models/AuditLog');
const logger = require('../utils/logger');

const currentYear = new Date().getFullYear();

const seedLeaveTypes = [
  {
    name: 'Annual Leave',
    code: 'AL',
    defaultDays: 20,
    isPaid: true,
    requiresAttachment: false,
    description: 'Paid vacation and recreational leave allocated annually.',
    isActive: true,
  },
  {
    name: 'Sick Leave',
    code: 'SL',
    defaultDays: 10,
    isPaid: true,
    requiresAttachment: true,
    description: 'Medical leave for illness or recovery. Medical cert required if exceeding 2 days.',
    isActive: true,
  },
  {
    name: 'Casual Leave',
    code: 'CL',
    defaultDays: 7,
    isPaid: true,
    requiresAttachment: false,
    description: 'Short-term leave for urgent personal matters.',
    isActive: true,
  },
  {
    name: 'Unpaid Leave',
    code: 'UL',
    defaultDays: 0,
    isPaid: false,
    requiresAttachment: false,
    description: 'Leave without pay when paid quotas are exhausted.',
    isActive: true,
  },
];

const seedUsers = [
  {
    employeeId: 'EMP-1000',
    firstName: 'System',
    lastName: 'Admin',
    email: 'admin@company.com',
    passwordHash: 'Admin@123456',
    role: 'admin',
    department: 'Executive',
    managerId: null,
    isActive: true,
  },
  {
    employeeId: 'EMP-1001',
    firstName: 'Sarah',
    lastName: 'Jenkins',
    email: 'sarah.jenkins@company.com',
    passwordHash: 'Manager@123',
    role: 'manager',
    department: 'Engineering',
    managerId: null, // Reports to Admin
    isActive: true,
  },
  {
    employeeId: 'EMP-1002',
    firstName: 'Alex',
    lastName: 'Rivera',
    email: 'alex.rivera@company.com',
    passwordHash: 'Employee@123',
    role: 'employee',
    department: 'Engineering',
    managerId: null, // Reports to Sarah Jenkins
    isActive: true,
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(config.db.uri);
    logger.info('Connected to MongoDB for comprehensive seeding...');

    // Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      LeaveType.deleteMany({}),
      LeaveBalance.deleteMany({}),
      LeaveRequest.deleteMany({}),
      // Using direct collection drop or delete for AuditLog since Mongoose hooks prevent deleteMany
      mongoose.connection.collection('auditlogs').deleteMany({}),
    ]);
    logger.info('Cleared existing collections (Users, LeaveTypes, LeaveBalances, LeaveRequests, AuditLogs).');

    // 1. Seed Users
    const admin = await User.create(seedUsers[0]);
    const manager = await User.create({ ...seedUsers[1], managerId: admin._id });
    const employee = await User.create({ ...seedUsers[2], managerId: manager._id });
    logger.info(`✅ Users seeded: Admin (${admin.employeeId}), Manager (${manager.employeeId}), Employee (${employee.employeeId})`);

    // 2. Seed Leave Types
    const createdLeaveTypes = await LeaveType.insertMany(seedLeaveTypes);
    logger.info(`✅ Leave Types seeded: ${createdLeaveTypes.map((t) => t.code).join(', ')}`);

    // 3. Seed Annual Leave Balances for all users
    const allUsers = [admin, manager, employee];
    const balancePromises = [];

    for (const u of allUsers) {
      for (const lt of createdLeaveTypes) {
        balancePromises.push(
          LeaveBalance.create({
            userId: u._id,
            leaveTypeId: lt._id,
            year: currentYear,
            totalAllocated: lt.defaultDays,
            used: 0,
            pending: 0,
          })
        );
      }
    }

    await Promise.all(balancePromises);
    logger.info(`✅ Annual leave quotas allocated for year ${currentYear} across all users.`);

    logger.info('🎉 Comprehensive database seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    logger.error(`Error during seeding: ${error.message}`, { stack: error.stack });
    process.exit(1);
  }
};

seedDatabase();
