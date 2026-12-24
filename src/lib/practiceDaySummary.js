// MelodyMath — pure per-day practice answer summary helper.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_PRACTICE_DAY_SUMMARY = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

  function isValidDate(value) {
    if (typeof value !== 'string') return false;
    const match = DATE_RE.exec(value);
    if (!match) return false;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1) return false;
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    const daysInMonth = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return day <= daysInMonth[month - 1];
  }

  function practiceDaySummary(answers) {
    if (!Array.isArray(answers)) return [];

    const byDate = Object.create(null);

    for (let i = 0; i < answers.length; i++) {
      const entry = answers[i];
      if (!entry || typeof entry !== 'object') continue;
      if (!isValidDate(entry.date)) continue;
      if (typeof entry.correct !== 'boolean') continue;

      let bucket = byDate[entry.date];
      if (!bucket) {
        bucket = { date: entry.date, attempts: 0, correct: 0 };
        byDate[entry.date] = bucket;
      }
      bucket.attempts += 1;
      if (entry.correct) bucket.correct += 1;
    }

    return Object.keys(byDate)
      .sort()
      .map(function (date) {
        const bucket = byDate[date];
        return {
          date: bucket.date,
          attempts: bucket.attempts,
          correct: bucket.correct,
          accuracy: Math.round((bucket.correct * 100) / bucket.attempts) / 100,
        };
      });
  }

  return { practiceDaySummary };
});
