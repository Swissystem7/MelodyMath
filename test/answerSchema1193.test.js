const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../src/lib/adaptive');
const B = require('../src/lib/banks');
const NUMBERS = require('../src/lib/numbers');

// Issue #1193, finding 1: the receiving code accepts the union answer
// type string | number | boolean | number[] — a boolean answer (the
// g4-frac-02 shape) is a yes/no question, not the string 'true'.
test('boolean answers match yes/no words, not the literal string', () => {
  assert.equal(A.isCorrect('כן', true), true);
  assert.equal(A.isCorrect('נכון', true), true);
  assert.equal(A.isCorrect('לא', true), false);
  assert.equal(A.isCorrect('לא', false), true);
  assert.equal(A.isCorrect('לא נכון', false), true);
  assert.equal(A.isCorrect(true, true), true);
  assert.equal(A.isCorrect(false, true), false);
});

// Issue #1193, finding 2: a bar-fill answer stored as decimals
// ([0.125, 0.25, 0.5, 1]) is converted to exact fractions before the
// comparison, so an eighth can never fail on float rounding (#1191).
test('decimal array answers compare as exact fractions, eighths included', () => {
  const expected = [0.125, 0.25, 0.5, 1];
  assert.equal(A.isCorrect(['1/8', '1/4', '1/2', '1'], expected), true);
  assert.equal(A.isCorrect('1/8, 1/4, 1/2, 1', expected), true);
  assert.equal(A.isCorrect(['1/8', '1/4', '1/2', '1/2'], expected), false);
  assert.equal(A.isCorrect(['1/8', '1/4'], expected), false);
  assert.equal(A.isCorrect('1/8', 0.125), true);
  assert.equal(A.isCorrect('3/8', 0.375), true);
  assert.equal(A.isCorrect('1/8', 0.126), false);
});

test('decimalToFraction is exact from the digits, never from the float', () => {
  assert.deepEqual(A.decimalToFraction(0.125), { n: 1, d: 8 });
  assert.deepEqual(A.decimalToFraction(0.25), { n: 1, d: 4 });
  assert.deepEqual(A.decimalToFraction(0.1), { n: 1, d: 10 });
  assert.deepEqual(A.decimalToFraction(0.333), { n: 333, d: 1000 });
  assert.deepEqual(A.decimalToFraction(1), { n: 1, d: 1 });
  assert.equal(A.decimalToFraction('abc'), null);
  assert.equal(A.decimalToFraction('1/8'), null);
  // the child's typed form stays form-separated: a decimal typed as an
  // answer to a fraction item is not silently a fraction
  assert.equal(A.isCorrect('0.5', '1/2'), false);
});

// Issue #1193, finding 3: circle items read pi from numbers.pi (3.14),
// never Math.PI, so the printed data and the answer round the same way.
test('circle items derive from numbers.pi, not Math.PI', () => {
  assert.equal(NUMBERS.pi, 3.14);
  assert.equal(B.NUMBERS, NUMBERS, 'the bank reads the shared numbers module');
  const byId = (id) => B.allItems().find((it) => it.id === id);
  assert.equal(byId('ו-geometry-606').answer, Math.round(10 * NUMBERS.pi * 100) / 100);
  assert.equal(byId('ו-geometry-606').answer, 31.4);
  assert.notEqual(byId('ו-geometry-606').answer, Math.round(10 * Math.PI * 100) / 100);
  assert.equal(byId('ו-geometry-609').answer, 43.96);
  assert.equal(byId('ו-geometry-610').answer, 10);
  assert.equal(byId('ו-geometry-1149').answer, 314);
  assert.equal(byId('ו-geometry-1150').answer, 62.8);
  assert.equal(byId('ו-geometry-1151').answer, 12.56);
  assert.equal(byId('ו-geometry-1152').answer, 10);
  assert.equal(byId('ו-geometry-1153').answer, 157);
  for (const id of ['ו-geometry-606', 'ו-geometry-1149']) {
    assert.match(byId(id).prompt, /π ≈ 3\.14/);
  }
});
