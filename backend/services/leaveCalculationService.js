const AppError = require('../utils/appError');

/**
 * Default company holidays for the current calendar year (ISO YYYY-MM-DD format).
 * In a production enterprise system, these could also be dynamically fetched from a Holiday MongoDB collection.
 */
const DEFAULT_COMPANY_HOLIDAYS_2026 = [
  '2026-01-01', // New Year's Day
  '2026-01-26', // Republic Day / National Holiday
  '2026-05-01', // Labor Day
  '2026-08-15', // Independence Day
  '2026-10-02', // Gandhi Jayanti / National Holiday
  '2026-12-25', // Christmas Day
];

/**
 * Service to calculate net working days between two dates.
 * Excludes weekends (Saturdays and Sundays) and company holidays.
 *
 * @param {string|Date} startInput - Start date of leave
 * @param {string|Date} endInput - End date of leave
 * @param {Array<string>} [customHolidays=DEFAULT_COMPANY_HOLIDAYS_2026] - Array of holiday date strings (YYYY-MM-DD)
 * @returns {number} Total net working days
 * @throws {AppError} If dates are invalid or endDate < startDate
 */
const calculateWorkingDays = (startInput, endInput, customHolidays = DEFAULT_COMPANY_HOLIDAYS_2026) => {
  const startDate = new Date(startInput);
  const endDate = new Date(endInput);

  // Validate date objects
  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    throw new AppError('Invalid date format provided for leave calculation.', 400);
  }

  // Normalize dates to midnight UTC for accurate day comparison without timezone drift
  const startUTC = Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const endUTC = Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());

  if (endUTC < startUTC) {
    throw new AppError('Leave end date cannot be earlier than start date.', 400);
  }

  const oneDayMs = 24 * 60 * 60 * 1000;
  let totalWorkingDays = 0;
  let currentUTC = startUTC;

  // Convert holiday strings to UTC timestamp set for O(1) lookup
  const holidayTimestamps = new Set(
    customHolidays.map((dateStr) => {
      const parts = dateStr.split('-');
      return Date.UTC(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    })
  );

  while (currentUTC <= endUTC) {
    const currentDate = new Date(currentUTC);
    const dayOfWeek = currentDate.getUTCDay(); // 0 = Sunday, 6 = Saturday

    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isHoliday = holidayTimestamps.has(currentUTC);

    if (!isWeekend && !isHoliday) {
      totalWorkingDays += 1;
    }

    currentUTC += oneDayMs;
  }

  return totalWorkingDays;
};

/**
 * Validate that a newly submitted leave request does not start in the past (allowing today).
 * @param {string|Date} startDate - Start date of leave
 * @throws {AppError} If date is before today
 */
const validateNotPastDate = (startDate) => {
  const start = new Date(startDate);
  const now = new Date();

  const startUTC = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  if (startUTC < todayUTC) {
    throw new AppError('Leave requests cannot be submitted for past dates.', 400);
  }
};

module.exports = {
  calculateWorkingDays,
  validateNotPastDate,
  DEFAULT_COMPANY_HOLIDAYS_2026,
};
