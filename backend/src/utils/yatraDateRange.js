function isDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validateYatraDateRange({ startDate, endDate, durationDays, today }) {
  const currentDate = today || new Date().toISOString().slice(0, 10);
  if (!isDateOnly(startDate) || startDate <= currentDate) {
    return 'Start date must be a valid date after today.';
  }
  if (!isDateOnly(endDate) || endDate < startDate) {
    return 'End date must be a valid date on or after the start date.';
  }

  const start = Date.parse(`${startDate}T00:00:00.000Z`);
  const end = Date.parse(`${endDate}T00:00:00.000Z`);
  const actualDuration = Math.floor((end - start) / 86_400_000) + 1;
  if (!Number.isInteger(durationDays) || durationDays !== actualDuration) {
    return 'Duration must match the selected start and end dates.';
  }
  return null;
}

module.exports = { validateYatraDateRange };
