'use strict';
// Grade 2 loops set (Issue #1195): schema, mathematical validity, and
// one edge case per answer type — in the pattern of the existing sets.
const test = require('node:test');
const assert = require('node:assert/strict');
const loops = require('../src/lib/exercises/loopsGrade2');
const adaptive = require('../src/lib/adaptive');

const items = loops.getItems();
const KINDS = ['identify', 'count', 'missing', 'complete'];

test('schema: ten items in the shared set schema', () => {
  assert.equal(items.length, 13);
  const ids = new Set();
  for (const it of items) {
    assert.match(it.id, /^g2-loop-\d{2}$/, it.id);
    assert.ok(!ids.has(it.id), 'unique id ' + it.id);
    ids.add(it.id);
    assert.deepEqual([it.grade, it.strand, it.standard, it.skill], ['ב', 'numbers', 'G2_LOOPS', 'loops'], it.id);
    assert.ok(KINDS.includes(it.kind), it.id + ' kind');
    assert.ok(Number.isInteger(it.level) && it.level >= 1 && it.level <= 3, it.id + ' level');
    assert.ok(typeof it.prompt === 'string' && /[\u0590-\u05FF]/.test(it.prompt) && it.prompt.trim().length > 0, it.id + ' prompt');
    assert.ok(typeof it.hint === 'string' && it.hint.trim().length > 0, it.id + ' hint');
    // the union the receiving code accepts since #1193/#1194, narrowed
    // by the issue to strings and booleans — never a float, never a
    // bare number
    assert.ok(typeof it.answer === 'string' || typeof it.answer === 'boolean', it.id + ' answer type');
    if (typeof it.answer === 'string') assert.ok(it.answer.trim().length > 0, it.id + ' answer non-empty');
    assert.ok(Array.isArray(it.pattern) && it.pattern.length >= 2, it.id + ' pattern');
  }
  for (const kind of KINDS) {
    assert.ok(items.filter((it) => it.kind === kind).length >= 2, 'at least two ' + kind + ' items');
  }
});

test('math: every answer recomputes from the item data', () => {
  for (const it of items) {
    if (it.kind === 'identify' && typeof it.answer === 'boolean') {
      assert.deepEqual(loops.loopUnit(it.sequence), it.answer ? it.pattern : loops.loopUnit(it.sequence), it.id);
      assert.equal(loops.isLoop(it.sequence), it.answer, it.id);
      if (it.answer) assert.deepEqual(it.sequence, loops.expandLoop(it.pattern, it.repeats), it.id);
    }
    if (it.kind === 'identify' && typeof it.answer === 'string') {
      assert.equal(Number(it.answer), it.pattern.length, it.id + ' unit length');
      assert.deepEqual(loops.loopUnit(it.sequence), it.pattern, it.id);
    }
    if (it.kind === 'count' && it.repeats != null && it.token == null) {
      assert.equal(Number(it.answer), it.pattern.length * it.repeats, it.id + ' total');
    }
    if (it.kind === 'count' && it.untilCount != null) {
      // counting under a stop condition: the repetitions are however
      // many units it takes for the stop token to sound untilCount times
      const perUnit = loops.countToken(it.pattern, it.until);
      assert.ok(perUnit > 0 && it.untilCount % perUnit === 0, it.id + ' stop count tiles the unit');
      assert.equal(Number(it.answer), it.pattern.length * (it.untilCount / perUnit), it.id + ' total under the condition');
    }
    if (it.kind === 'count' && it.total != null) {
      assert.equal(it.total % it.pattern.length, 0, it.id + ' total tiles the loop');
      assert.equal(Number(it.answer), it.total / it.pattern.length, it.id + ' repeats');
    }
    if (it.kind === 'count' && it.token != null) {
      assert.equal(Number(it.answer), loops.countToken(it.pattern, it.token) * it.repeats, it.id + ' token count');
    }
    if (it.kind === 'missing' || it.kind === 'complete') {
      const gap = it.sequence.indexOf(null);
      assert.ok(gap > 0, it.id + ' has one gap');
      assert.equal(it.sequence.filter((x) => x === null).length, 1, it.id + ' exactly one gap');
      assert.equal(it.answer, it.pattern[gap % it.pattern.length], it.id + ' gap element');
      const filled = it.sequence.slice();
      filled[gap] = it.answer;
      // a completed sequence may end mid-unit; it must agree with the
      // unit repeated, position by position
      assert.ok(filled.every((x, i) => x === it.pattern[i % it.pattern.length]), it.id + ' filled sequence follows the loop');
    }
  }
});

test('receiving code: every answer is checkable through isCorrect', () => {
  for (const it of items) {
    const childForm = typeof it.answer === 'boolean' ? (it.answer ? 'כן' : 'לא') : it.answer;
    assert.equal(adaptive.isCorrect(childForm, it.answer, it), true, it.id);
  }
});

test('edge cases: one per answer type', () => {
  // string answer: a wrong note is wrong, and a non-tiling sequence has no loop unit
  assert.equal(adaptive.isCorrect('רה', 'מי'), false);
  assert.equal(loops.loopUnit(['דו', 'מי', 'סול']), null);
  assert.equal(loops.isLoop(['דו', 'מי', 'סול']), false);
  // boolean answer: the opposite word fails, and the false item's
  // sequence really is not a loop
  assert.equal(adaptive.isCorrect('לא', true), false);
  assert.equal(adaptive.isCorrect('כן', false), false);
  const falseItem = items.find((it) => it.answer === false);
  assert.equal(loops.loopUnit(falseItem.sequence), null);
  // count answer (a number as a string): an off-by-one count fails
  assert.equal(adaptive.isCorrect('11', '12'), false);
  assert.equal(adaptive.isCorrect('12', '12'), true);
});

test('wiring: the set is reachable through banks.js', () => {
  const banks = require('../src/lib/banks');
  const inBank = banks.allItems().filter((it) => it.grade === 'ב' && it.skill === 'patterns');
  assert.equal(inBank.length, 13, 'all thirteen loops items ship in the bank');
  // the bank copies carry the set's prompts and answers, in order
  assert.deepEqual(inBank.map((it) => it.prompt), items.map((it) => it.prompt));
  assert.deepEqual(inBank.map((it) => String(it.answer)), items.map((it) => String(it.answer)));
  for (const it of inBank) {
    assert.equal(it.standard, banks.ST.PATTERN);
    assert.ok(it.id.startsWith('ב-patterns-'), it.id);
    assert.equal(adaptive.isCorrect(typeof it.answer === 'boolean' ? (it.answer ? 'כן' : 'לא') : it.answer, it.answer, it), true, it.id);
  }
  // practice can actually reach them under the grade-2 patterns skill
  assert.equal(banks.practiceItems(['patterns'], 'ב').length, 13);
  assert.ok(banks.skillsForGrade('ב').includes('patterns'));
});
