'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { practiceDaySummary } = require('../src/lib/practiceDaySummary');

test('groups answers per day into distinct daily summaries', () => {
  const result = practiceDaySummary([
    { date: '2026-03-01', correct: true },
    { date: '2026-03-02', correct: false },
    { date: '2026-03-01', correct: false },
  ]);

  assert.equal(result.length, 2);
  assert.deepEqual(
    result.map((r) => r.date),
    ['2026-03-01', '2026-03-02']
  );
});

test('counts attempts and correct answers accurately per day', () => {
  const result = practiceDaySummary([
    { date: '2026-05-10', correct: true },
    { date: '2026-05-10', correct: true },
    { date: '2026-05-10', correct: false },
    { date: '2026-05-10', correct: true },
    { date: '2026-05-11', correct: false },
    { date: '2026-05-11', correct: false },
  ]);

  assert.deepEqual(result, [
    { date: '2026-05-10', attempts: 4, correct: 3, accuracy: 0.75 },
    { date: '2026-05-11', attempts: 2, correct: 0, accuracy: 0 },
  ]);
});

test('rounds accuracy to 2 decimal places', () => {
  const result = practiceDaySummary([
    { date: '2026-01-01', correct: true },
    { date: '2026-01-01', correct: false },
    { date: '2026-01-01', correct: false }, // 1/3 -> 0.33
    { date: '2026-01-02', correct: true },
    { date: '2026-01-02', correct: true },
    { date: '2026-01-02', correct: false }, // 2/3 -> 0.67
    { date: '2026-01-03', correct: true },
    { date: '2026-01-03', correct: true }, // 2/2 -> 1
  ]);

  assert.deepEqual(result, [
    { date: '2026-01-01', attempts: 3, correct: 1, accuracy: 0.33 },
    { date: '2026-01-02', attempts: 3, correct: 2, accuracy: 0.67 },
    { date: '2026-01-03', attempts: 2, correct: 2, accuracy: 1 },
  ]);
});

test('sorts output by date ascending regardless of input order', () => {
  const result = practiceDaySummary([
    { date: '2026-12-31', correct: true },
    { date: '2025-01-05', correct: true },
    { date: '2026-02-14', correct: false },
    { date: '2025-11-20', correct: true },
  ]);

  assert.deepEqual(
    result.map((r) => r.date),
    ['2025-01-05', '2025-11-20', '2026-02-14', '2026-12-31']
  );
});

test('ignores entries with invalid date strings and accepts valid leap day', () => {
  const result = practiceDaySummary([
    { date: '2026-02-29', correct: true }, // non-leap year
    { date: '2024-02-29', correct: true }, // valid leap year
    { date: '2026-04-31', correct: true }, // April has 30 days
    { date: '2026-13-01', correct: true }, // invalid month
    { date: '2026-00-10', correct: true }, // invalid month
    { date: '2026-1-5', correct: true }, // not YYYY-MM-DD
    { date: '2026/05/01', correct: true }, // wrong separator
    { date: '2026-05-01T10:00:00Z', correct: true }, // timestamp, not YYYY-MM-DD
    { date: 'not-a-date', correct: true },
    { date: 20260501, correct: true },
    { date: null, correct: true },
    { correct: true },
  ]);

  assert.deepEqual(result, [
    { date: '2024-02-29', attempts: 1, correct: 1, accuracy: 1 },
  ]);
});

test('ignores entries whose correct field is not a boolean or entry is not an object', () => {
  const result = practiceDaySummary([
    { date: '2026-06-01', correct: true },
    { date: '2026-06-01', correct: 1 },
    { date: '2026-06-01', correct: 0 },
    { date: '2026-06-01', correct: 'true' },
    { date: '2026-06-01', correct: 'false' },
    { date: '2026-06-01', correct: null },
    { date: '2026-06-01', correct: undefined },
    { date: '2026-06-01' },
    null,
    undefined,
    '2026-06-01',
    42,
  ]);

  assert.deepEqual(result, [
    { date: '2026-06-01', attempts: 1, correct: 1, accuracy: 1 },
  ]);
});

test('returns empty array for empty input array', () => {
  assert.deepEqual(practiceDaySummary([]), []);
});

test('returns empty array for non-array inputs', () => {
  assert.deepEqual(practiceDaySummary(null), []);
  assert.deepEqual(practiceDaySummary(undefined), []);
  assert.deepEqual(practiceDaySummary('2026-01-01'), []);
  assert.deepEqual(practiceDaySummary(123), []);
  assert.deepEqual(practiceDaySummary({ date: '2026-01-01', correct: true }), []);
});

test('does not mutate the input array or its elements', () => {
  const input = [
    Object.freeze({ date: '2026-07-02', correct: false }),
    Object.freeze({ date: '2026-07-01', correct: true }),
    Object.freeze({ date: '2026-07-02', correct: true }),
  ];
  Object.freeze(input);

  const snapshot = input.map((item) => ({ ...item }));
  const result = practiceDaySummary(input);

  assert.deepEqual(input, snapshot);
  assert.deepEqual(result, [
    { date: '2026-07-01', attempts: 1, correct: 1, accuracy: 1 },
    { date: '2026-07-02', attempts: 2, correct: 1, accuracy: 0.5 },
  ]);
});
