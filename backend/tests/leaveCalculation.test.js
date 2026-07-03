const { calculateWorkingDays, validateNotPastDate } = require('../services/leaveCalculationService');

describe('Leave Calculation Service Test Suite', () => {
  test('should calculate 5 working days for a standard Monday to Friday week', () => {
    // 2026-07-06 is Monday, 2026-07-10 is Friday
    const days = calculateWorkingDays('2026-07-06', '2026-07-10');
    expect(days).toBe(5);
  });

  test('should exclude Saturday and Sunday when range spans across a weekend', () => {
    // 2026-07-10 (Friday) to 2026-07-14 (Tuesday): Fri(1), Sat(0), Sun(0), Mon(1), Tue(1) = 3 days
    const days = calculateWorkingDays('2026-07-10', '2026-07-14');
    expect(days).toBe(3);
  });

  test('should exclude company holiday from working days calculation', () => {
    // Republic Day 2026-01-26 is a Monday.
    // Range 2026-01-26 (Monday Holiday) to 2026-01-27 (Tuesday): Mon(0), Tue(1) = 1 day
    const days = calculateWorkingDays('2026-01-26', '2026-01-27');
    expect(days).toBe(1);
  });

  test('should throw error if end date is earlier than start date', () => {
    expect(() => {
      calculateWorkingDays('2026-07-10', '2026-07-01');
    }).toThrow('Leave end date cannot be earlier than start date.');
  });

  test('should throw error when validating a date that is in the past', () => {
    const pastDate = '2020-01-01';
    expect(() => {
      validateNotPastDate(pastDate);
    }).toThrow('Leave requests cannot be submitted for past dates.');
  });
});
