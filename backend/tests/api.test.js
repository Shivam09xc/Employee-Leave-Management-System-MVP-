const request = require('supertest');
const app = require('../app');
const { generateAccessToken } = require('../utils/jwt');

describe('REST API Integration Test Suite', () => {
  test('GET /api/v1/health should return 200 operational status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('operational');
  });

  test('GET /api/v1/leaves/types should return 401 without authorization header', async () => {
    const res = await request(app).get('/api/v1/leaves/types');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Authentication required');
  });

  test('POST /api/v1/auth/login should return 422 when email format is invalid', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'not-an-email', password: 'password123' });

    expect(res.statusCode).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.validationErrors).toBeDefined();
    expect(res.body.validationErrors[0].field).toBe('email');
  });

  test('POST /api/v1/leaves should return 422 when endDate is before startDate', async () => {
    const validToken = generateAccessToken({
      userId: '65a000000000000000000001',
      role: 'employee',
      employeeId: 'EMP-1002',
    });

    const User = require('../models/User');
    const spy = jest.spyOn(User, 'findById').mockResolvedValue({
      _id: '65a000000000000000000001',
      employeeId: 'EMP-1002',
      email: 'alex@company.com',
      role: 'employee',
      isActive: true,
    });

    const res = await request(app)
      .post('/api/v1/leaves')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        leaveTypeId: '65b000000000000000000001',
        startDate: '2026-08-20',
        endDate: '2026-08-10', // Invalid: before start
        reason: 'Testing date order validation in API payload',
      });

    expect(res.statusCode).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.validationErrors).toBeDefined();

    spy.mockRestore();
  });

  test('GET /api/v1/leaves/team-requests should return 403 when employee role attempts access', async () => {
    const employeeToken = generateAccessToken({
      userId: '65a000000000000000000001',
      role: 'employee', // Not manager or admin
      employeeId: 'EMP-1002',
    });

    // We mock mongoose User.findById to satisfy authMiddleware check in test without DB
    const User = require('../models/User');
    jest.spyOn(User, 'findById').mockResolvedValue({
      _id: '65a000000000000000000001',
      employeeId: 'EMP-1002',
      email: 'alex@company.com',
      role: 'employee',
      isActive: true,
    });

    const res = await request(app)
      .get('/api/v1/leaves/team-requests')
      .set('Authorization', `Bearer ${employeeToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Access denied');

    User.findById.mockRestore();
  });
});
