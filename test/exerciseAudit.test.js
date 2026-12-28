// 28.12.2026: an audit of all the bank items against the Ministry programme and
// against the numbers they sound. These are the rules it found broken.
const test = require('node:test');
const assert = require('node:assert/strict');
const banks = require('../src/lib/banks');
const NP = require('../src/components/NumberPlay');
const ten = require('../src/lib/music/takeAwayTen');
const shape = require('../src/lib/music/shapeWalk');

const all = banks.allItems();
const by = (id) => all.find((it) => it.id === id);

test('grade ב word problems stay within 100, except the Ministry’s own 110 ₪ question', () => {
  // «חיבור וחיסור בתחום ה־100» (Newprogramgrade2.pdf)
  const over = all.filter((it) => it.grade === 'ב' && it.skill === 'word_problems')
    .filter((it) => [String(it.answer)].concat(it.prompt.match(/\d+/g) || []).some((n) => Number(n) > 100));
  assert.deepEqual(over.map((it) => it.prompt), []);
});

test('grade א word problems stay within 20, or in whole tens', () => {
  // «חיבור וחיסור בתחום ה־20», «חיבור וחיסור בעשרות שלמות» (Newprogramgrade1.pdf)
  all.filter((it) => it.grade === 'א' && it.skill === 'word_problems').forEach((it) => {
    const nums = (it.prompt.match(/\d+/g) || []).concat(String(it.answer)).map(Number);
    assert.ok(nums.every((n) => n <= 20) || nums.every((n) => n % 10 === 0), it.prompt);
  });
});

test('grade ב pictogram keys are multiples the grade learns', () => {
  all.filter((it) => it.grade === 'ב' && it.widget === 'pictogram').forEach((it) => {
    assert.ok([1, 2, 4, 5, 10].includes(it.chart.key), it.prompt);
    it.chart.rows.forEach((r) => assert.equal(r.count % it.chart.key, 0, it.prompt));
  });
});

test('beats that went silent are taken away, not added', () => {
  [['א-subtraction-73', 8, 2], ['א-subtraction-78', 6, 1]].forEach(([id, start, take]) => {
    const it = by(id), s = ten.specForItem(it);
    assert.deepEqual([s.kind, s.start, s.take, s.remaining], ['takeAway', start, take, Number(it.answer)]);
    const remain = ten.soundEvents(s).filter((e) => e.phase === 'remain').reduce((n, e) => n + e.v, 0);
    assert.equal(remain, Number(it.answer));
  });
});

test('the number strip never plays part of the numbers', () => {
  const strip = (prompt, skill) => NP.extractNumberPlan({ prompt: prompt, skill: skill || 'multiplication', grade: 'ד' });
  assert.equal(strip('8,004 − 3,527'), null, 'a comma does not split a number');
  assert.equal(strip('9 × 1,000 = ?'), null);
  assert.equal(strip('2 + 3 × 4 = ?'), null, 'two operations');
  assert.equal(strip('תיבה 5×4×2 ס״מ. כמה מ״ל מים היא מכילה?'), null);
  assert.equal(strip('36 − 12 : 4 + 2 = ?'), null);
  assert.deepEqual(strip('4 + 3 + 2 + 1 = ?', 'addition').groups.map((g) => g.value), [4, 3, 2, 1]);
  assert.deepEqual(strip('3 × 5 = ?').groups.map((g) => g.value), [5, 5, 5]);
  assert.equal(strip('12 - 5 = ?', 'subtraction').groups.length, 2);
  all.forEach((it) => {
    const plan = NP.extractNumberPlan(it);
    if (!plan) return;
    if (plan.op === 'multiplication' || plan.op === 'addition' || plan.op === 'counting') {
      if (!/☐/.test(it.prompt) && /^\d+$/.test(String(it.answer))) assert.equal(plan.totalValue, Number(it.answer), it.id + ' ' + it.prompt);
    }
  });
});

test('grade ב meets the right angle as a page corner, and hears it', () => {
  assert.deepEqual(shape.specForItem(by('ב-geometry-317')).angles, [120]);
  assert.deepEqual(shape.specForItem(by('ב-geometry-318')).angles, [90]);
});

test('hints say what is true', () => {
  assert.match(by('ב-addition-270').hint, /בלי מעבר/);
  assert.match(by('ב-place_value-287').hint, /השמאלית/);
  assert.match(by('ב-place_value-295').hint, /המאות/);
  assert.doesNotMatch(by('ד-basic_fractions-239').prompt, /= \?/, 'the box takes a count of quarters, not 3/4');
  all.forEach((it) => assert.doesNotMatch(String(it.hint), /מוסיפים 0|ונשארות [01] /, it.id));
});
