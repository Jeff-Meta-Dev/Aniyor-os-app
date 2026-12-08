const test = require('node:test');
const assert = require('node:assert/strict');
const { validateYatraDateRange } = require('../src/utils/yatraDateRange');

const today = '2026-11-26';

test('accepts a future date range when duration matches inclusive dates', () => {
  assert.equal(
    validateYatraDateRange({
      startDate: '2026-11-27',
      endDate: '2026-11-30',
      durationDays: 4,
      today,
    }),
    null
  );
});

test('rejects a start date that is today or earlier', () => {
  for (const startDate of ['2026-11-26', '2026-11-25']) {
    assert.match(
      validateYatraDateRange({
        startDate,
        endDate: '2026-11-28',
        durationDays: 3,
        today,
      }),
      /after today/
    );
  }
});

test('rejects invalid dates, reversed ranges, and mismatched duration', () => {
  assert.match(
    validateYatraDateRange({
      startDate: '2026-02-30',
      endDate: '2026-03-02',
      durationDays: 1,
      today,
    }),
    /Start date/
  );
  assert.match(
    validateYatraDateRange({
      startDate: '2026-11-28',
      endDate: '2026-11-27',
      durationDays: 1,
      today,
    }),
    /on or after/
  );
  assert.match(
    validateYatraDateRange({
      startDate: '2026-11-27',
      endDate: '2026-11-30',
      durationDays: 3,
      today,
    }),
    /Duration must match/
  );
});
