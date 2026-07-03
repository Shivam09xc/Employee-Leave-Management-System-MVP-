const mongoose = require('mongoose');
const config = require('../config/env.config');
const User = require('../models/User');
const logger = require('../utils/logger');

const seedUsers = [
  {
    employeeId: 'EMP-1000',
    firstName: 'System',
    lastName: 'Admin',
    email: 'admin@company.com',
    passwordHash: 'Admin@123456', // Auto-hashed via pre-save hook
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
    managerId: null, // Reports to Admin/CEO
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
    managerId: null, // Will be set to Sarah Jenkins dynamically
    isActive: true,
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(config.db.uri);
    logger.info('Connected to MongoDB for database seeding...');

    // Clear existing users
    await User.deleteMany({});
    logger.info('Cleared existing User collection.');

    // 1. Create Admin
    const admin = await User.create(seedUsers[0]);
    logger.info(`✅ Admin created: ${admin.email} (EMP-1000)`);

    // 2. Create Engineering Manager (reporting to Admin)
    const managerData = { ...seedUsers[1], managerId: admin._id };
    const manager = await User.create(managerData);
    logger.info(`✅ Manager created: ${manager.email} (EMP-1001) -> Reports to Admin`);

    // 3. Create Engineer Employee (reporting to Manager)
    const employeeData = { ...seedUsers[2], managerId: manager._id };
    const employee = await User.create(employeeData);
    logger.info(`✅ Employee created: ${employee.email} (EMP-1002) -> Reports to Sarah Jenkins`);

    logger.info('🎉 Database seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    logger.error(`Error during seeding: ${error.message}`, { stack: error.stack });
    process.exit(1);
  }
};

seedDatabase();
