const { generateAccessToken, verifyAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');

describe('JWT Utility Test Suite', () => {
  const samplePayload = {
    userId: '65a000000000000000000001',
    role: 'admin',
    employeeId: 'EMP-1000',
  };

  test('should generate and verify a valid Access Token', () => {
    const token = generateAccessToken(samplePayload);
    expect(typeof token).toBe('string');
    expect(token.split('.').length).toBe(3); // Valid JWT structure

    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe(samplePayload.userId);
    expect(decoded.role).toBe(samplePayload.role);
    expect(decoded.employeeId).toBe(samplePayload.employeeId);
    expect(decoded.iss).toBe('elms-api');
  });

  test('should generate and verify a valid Refresh Token', () => {
    const token = generateRefreshToken({ userId: samplePayload.userId });
    expect(typeof token).toBe('string');

    const decoded = verifyRefreshToken(token);
    expect(decoded.userId).toBe(samplePayload.userId);
    expect(decoded.iss).toBe('elms-api');
  });

  test('should throw error when verifying malformed or altered token', () => {
    const token = generateAccessToken(samplePayload);
    const malformedToken = token + 'altered_string';

    expect(() => {
      verifyAccessToken(malformedToken);
    }).toThrow();
  });
});
