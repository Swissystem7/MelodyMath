// Patterns depth floor — the gap analysis of 31.12.2026 found patterns
// was the thinnest skill in the bank: exactly 10 items in each of
// grades א׳–ד׳, while every other skill carried 12+. The bank's own
// depth floor (coverageByGrade: 8+ items, 2+ per level) is necessary
// but not sufficient — this test locks the stronger floor the analysis
// asked for: at least 12 patterns items in every grade that teaches
// the skill, so patterns cannot quietly become the thinnest again.
const test = require('node:test');
const assert = require('node:assert/strict');

const banks = require('../src/lib/banks.js');

test('patterns carries at least 12 items in each of grades א׳–ד׳, at least 2 per level', () => {
  const cov = banks.coverageByGrade();
  for (const grade of ['א', 'ב', 'ג', 'ד']) {
    const cell = cov[grade] && cov[grade].patterns;
    assert.ok(cell, grade + ': patterns is a listed skill');
    assert.ok(cell.total >= 12, grade + ': patterns has ' + cell.total + ' items, the floor is 12');
    for (const level of [1, 2, 3]) {
      assert.ok((cell.byLevel[level] || 0) >= 2, grade + ': level ' + level + ' has ' + (cell.byLevel[level] || 0) + ' patterns items, the floor is 2');
    }
  }
});
