'use strict';
// Schema-validator tests for the exercise bank (the six grade sets).
// The validator below is the schema contract the sets share — the same
// one the #1195 issue points at and that #1193/#1194 aligned the
// receiving code with: required fields, and an answer whose type is in
// the union string | number | boolean | number[] (a fraction string,
// a finite number, a boolean, or a non-empty array of those). Every
// item of the six existing sets must pass it, every answer type is
// exercised, and a deliberately broken item is rejected.
// This file only reads the sets; it changes none of them.
const test = require('node:test');
const assert = require('node:assert/strict');
const banks = require('../src/lib/banks');
const adaptive = require('../src/lib/adaptive');
const tapTempoMean = require('../src/lib/exercises/tapTempoMean');
// The loops sets land with #1196 (grade 2) and its grade-1 sibling;
// validate them whenever present, without failing this file before
// those PRs merge.
let loopsGrade2 = null;
try { loopsGrade2 = require('../src/lib/exercises/loopsGrade2'); } catch (e) { loopsGrade2 = null; }
let loopsGrade1 = null;
try { loopsGrade1 = require('../src/lib/exercises/loopsGrade1'); } catch (e) { loopsGrade1 = null; }
let loopsGrade3 = null;
try { loopsGrade3 = require('../src/lib/exercises/loopsGrade3'); } catch (e) { loopsGrade3 = null; }
let loopsGrade4 = null;
try { loopsGrade4 = require('../src/lib/exercises/loopsGrade4'); } catch (e) { loopsGrade4 = null; }

const GRADES = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];

function validateItem(it) {
  if (!it || typeof it !== 'object' || Array.isArray(it)) return { valid: false, reason: 'not an object' };
  if (typeof it.id !== 'string' || it.id.trim() === '') return { valid: false, reason: 'missing id' };
  if (!GRADES.includes(it.grade)) return { valid: false, reason: 'grade is not one of the six sets: ' + it.grade };
  if (typeof it.prompt !== 'string' || it.prompt.trim() === '') return { valid: false, reason: 'missing prompt' };
  if (typeof it.hint !== 'string') return { valid: false, reason: 'missing hint' };
  if (typeof it.strand !== 'string' || it.strand === '') return { valid: false, reason: 'missing strand' };
  if (typeof it.standard !== 'string' || it.standard === '') return { valid: false, reason: 'missing standard' };
  if (!Number.isInteger(it.level) || it.level < 1 || it.level > 3) return { valid: false, reason: 'level outside 1-3' };
  const a = it.answer;
  if (typeof a === 'string') {
    if (a.trim() === '') return { valid: false, reason: 'empty string answer' };
    if (/^-?\d+\/\d+$/.test(a.trim()) && !adaptive.parseSimpleFraction(a)) {
      return { valid: false, reason: 'fraction answer does not parse: ' + a };
    }
    return { valid: true };
  }
  if (typeof a === 'number') {
    return Number.isFinite(a) ? { valid: true } : { valid: false, reason: 'non-finite number answer' };
  }
  if (typeof a === 'boolean') return { valid: true };
  if (Array.isArray(a)) {
    if (a.length === 0) return { valid: false, reason: 'empty array answer' };
    const bad = a.find((x) => !(typeof x === 'string' && x.trim() !== '') && !(typeof x === 'number' && Number.isFinite(x)) && typeof x !== 'boolean');
    return bad === undefined ? { valid: true } : { valid: false, reason: 'bad array element: ' + JSON.stringify(bad) };
  }
  return { valid: false, reason: 'answer type outside the union: ' + typeof a };
}

test('all six sets: every bank item passes the schema validator', () => {
  const items = banks.allItems();
  assert.ok(items.length > 1000, 'the bank is loaded');
  for (const grade of GRADES) {
    const set = items.filter((it) => it.grade === grade);
    assert.ok(set.length > 100, 'set ' + grade + ' is populated: ' + set.length);
    for (const it of set) {
      const v = validateItem(it);
      assert.ok(v.valid, it.id + ' (set ' + grade + '): ' + (v.reason || ''));
    }
  }
});

test('the standalone sets pass too (tap tempo numbers, loops booleans)', () => {
  for (const it of tapTempoMean.getItems()) {
    const v = validateItem(it);
    assert.ok(v.valid, it.id + ': ' + (v.reason || ''));
  }
  if (loopsGrade2) {
    for (const it of loopsGrade2.getItems()) {
      const v = validateItem(it);
      assert.ok(v.valid, it.id + ': ' + (v.reason || ''));
    }
  }
  if (loopsGrade1) {
    for (const it of loopsGrade1.getItems()) {
      const v = validateItem(it);
      assert.ok(v.valid, it.id + ': ' + (v.reason || ''));
    }
  }
  if (loopsGrade3) {
    for (const it of loopsGrade3.getItems()) {
      const v = validateItem(it);
      assert.ok(v.valid, it.id + ': ' + (v.reason || ''));
    }
  }
  if (loopsGrade4) {
    for (const it of loopsGrade4.getItems()) {
      const v = validateItem(it);
      assert.ok(v.valid, it.id + ': ' + (v.reason || ''));
    }
  }
});

test('every answer type is exercised and checkable', () => {
  const items = banks.allItems();
  // fraction string, from the bank itself
  const frac = items.find((it) => typeof it.answer === 'string' && /^-?\d+\/\d+$/.test(it.answer.trim()));
  assert.ok(frac, 'the bank has a fraction-string answer');
  assert.ok(validateItem(frac).valid);
  assert.equal(adaptive.isCorrect(frac.answer, frac.answer, frac), true);
  assert.equal(adaptive.isCorrect('2/4', '1/2'), true, 'equivalent fractions compare exactly');
  // number, from the bank itself
  const num = items.find((it) => typeof it.answer === 'number');
  assert.ok(num, 'the bank has a number answer');
  assert.ok(validateItem(num).valid);
  assert.equal(adaptive.isCorrect(num.answer, num.answer, num), true);
  // boolean — the g4-frac-02 shape from #1193, and the real loops set
  const boolItem = { id: 'g4-frac-02', grade: 'ד', strand: 'numbers', standard: 'G4_FRAC', skill: 'fractions', level: 2, prompt: 'האם 2/4 שווה ל־1/2?', hint: 'מצמצמים את 2/4 בחצי.', answer: true };
  assert.ok(validateItem(boolItem).valid);
  assert.equal(adaptive.isCorrect('כן', boolItem.answer, boolItem), true);
  assert.equal(adaptive.isCorrect('לא', boolItem.answer, boolItem), false);
  // array — the bar_fill_fractions_g3 shape from #1193: decimals that
  // must convert to exact fractions before comparing (#1191/#1194)
  const arrItem = { id: 'bar_fill_fractions_g3', grade: 'ג', strand: 'numbers', standard: 'G3_FRAC', skill: 'fractions', level: 2, prompt: 'מלאו את התיבה בחלקים הבאים.', hint: 'שמינית היא 0.125 מהתיבה.', answer: [0.125, 0.25, 0.5, 1] };
  assert.ok(validateItem(arrItem).valid);
  assert.equal(adaptive.isCorrect(['1/8', '1/4', '1/2', '1'], arrItem.answer, arrItem), true);
  assert.equal(adaptive.isCorrect(['1/8', '1/4', '1/2', '1/2'], arrItem.answer, arrItem), false);
});

test('every bank answer checks against itself through the receiving code', () => {
  for (const it of banks.allItems()) {
    assert.equal(adaptive.isCorrect(it.answer, it.answer, it), true, it.id);
  }
});

test('a deliberately broken item is rejected, with a reason', () => {
  const good = { id: 'g2-x-01', grade: 'ב', strand: 'numbers', standard: 'G2_X', skill: 'loops', level: 1, prompt: 'שאלה?', hint: 'רמז', answer: '3' };
  assert.ok(validateItem(good).valid, 'the intact control item passes');
  const broken = [
    ['null item', null],
    ['missing prompt', { ...good, prompt: undefined }],
    ['empty prompt', { ...good, prompt: '  ' }],
    ['missing standard', { ...good, standard: '' }],
    ['grade outside the six sets', { ...good, grade: 'ז' }],
    ['level outside 1-3', { ...good, level: 7 }],
    ['answer as an object', { ...good, answer: { value: 3 } }],
    ['answer NaN', { ...good, answer: NaN }],
    ['answer empty string', { ...good, answer: '' }],
    ['answer fraction with a zero denominator', { ...good, answer: '1/0' }],
    ['answer empty array', { ...good, answer: [] }],
    ['answer array with a null element', { ...good, answer: [0.125, null] }],
    ['answer missing', { ...good, answer: undefined }]
  ];
  for (const [name, item] of broken) {
    const v = validateItem(item);
    assert.equal(v.valid, false, name + ' is rejected');
    assert.ok(typeof v.reason === 'string' && v.reason.length > 0, name + ' carries a reason');
  }
});
