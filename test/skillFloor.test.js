// The bank-wide depth floor — the generalization of the patterns floor.
// The gap analysis of 31.12.2026 found patterns the thinnest skill in
// the bank (10 items per grade while others carried 12+); #1210 fixed
// patterns and locked its floor. The same measurement then found nine
// more cells under 12 — the arithmetic cells of grades ד׳–ו׳ that had
// been built to the older floor of 8. This test locks the standard for
// every skill in every grade: at least 12 items, at least 2 at each
// level. A cell the programme does not teach in that grade is not in
// coverageByGrade at all, so nothing here asks for items the grade
// does not teach.
const test = require('node:test');
const assert = require('node:assert/strict');

const banks = require('../src/lib/banks.js');

test('every skill in every grade carries at least 12 items, at least 2 per level', () => {
  const cov = banks.coverageByGrade();
  const thin = [];
  for (const grade of Object.keys(cov)) {
    for (const skill of Object.keys(cov[grade])) {
      const cell = cov[grade][skill];
      if (cell.total < 12) thin.push(grade + '/' + skill + ': ' + cell.total + ' items');
      for (const level of [1, 2, 3]) {
        if ((cell.byLevel[level] || 0) < 2) thin.push(grade + '/' + skill + ' level ' + level + ': ' + (cell.byLevel[level] || 0));
      }
    }
  }
  assert.deepEqual(thin, [], 'cells under the depth floor');
});
