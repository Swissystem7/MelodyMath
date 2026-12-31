'use strict';
// Grade 3 loops set (Issue #1195, grade-ג׳ sibling of loopsGrade2 and
// loopsGrade1): schema, mathematical validity, and one edge case per
// answer type — in the pattern of the existing sets. Grade-ג׳ adds the
// two new shapes: a loop with a stop condition and cumulative counting.
const test = require('node:test');
const assert = require('node:assert/strict');
const loops = require('../src/lib/exercises/loopsGrade3');
const adaptive = require('../src/lib/adaptive');

const items = loops.getItems();
const KINDS = ['identify', 'count', 'missing', 'complete'];

test('schema: ten items in the shared set schema', () => {
  assert.equal(items.length, 13);
  const ids = new Set();
  for (const it of items) {
    assert.match(it.id, /^g3-loop-\d{2}$/, it.id);
    assert.ok(!ids.has(it.id), 'unique id ' + it.id);
    ids.add(it.id);
    assert.deepEqual([it.grade, it.strand, it.standard, it.skill], ['ג', 'numbers', 'G3_LOOPS', 'loops'], it.id);
    assert.ok(KINDS.includes(it.kind), it.id + ' kind');
    assert.ok(Number.isInteger(it.level) && it.level >= 1 && it.level <= 3, it.id + ' level');
    assert.ok(typeof it.prompt === 'string' && /[\u0590-\u05FF]/.test(it.prompt) && it.prompt.trim().length > 0, it.id + ' prompt');
    assert.ok(it.prompt.trim().split(/\s+/).length <= 15, it.id + ' prompt up to 15 words');
    assert.ok(typeof it.hint === 'string' && it.hint.trim().length > 0, it.id + ' hint');
    // the union the receiving code accepts since #1193/#1194, narrowed
    // by the issue to strings and booleans — never a float, never a
    // bare number
    assert.ok(typeof it.answer === 'string' || typeof it.answer === 'boolean', it.id + ' answer type');
    if (typeof it.answer === 'string') assert.ok(it.answer.trim().length > 0, it.id + ' answer non-empty');
    // grade-ג׳ units run three to five elements
    assert.ok(Array.isArray(it.pattern) && it.pattern.length >= 3 && it.pattern.length <= 5, it.id + ' pattern');
  }
  for (const kind of KINDS) {
    assert.ok(items.filter((it) => it.kind === kind).length >= 2, 'at least two ' + kind + ' items');
  }
});

test('math: every answer recomputes from the item data', () => {
  for (const it of items) {
    if (it.kind === 'identify' && it.until == null) {
      // identify answers are the bank's כן/לא strings, so SongHome
      // answers them by options, not by typing
      assert.equal(it.answer, loops.isLoop(it.sequence) ? 'כן' : 'לא', it.id);
      if (it.answer === 'כן') {
        assert.deepEqual(loops.loopUnit(it.sequence), it.pattern, it.id);
        assert.deepEqual(it.sequence, loops.expandLoop(it.pattern, it.repeats), it.id);
      } else {
        assert.equal(loops.loopUnit(it.sequence), null, it.id);
      }
    }
    if (it.kind === 'identify' && it.until != null) {
      // a loop with a stop condition: the stop token is not part of the
      // unit, it sounds last, and everything before it follows the
      // unit position by position (the last round may be cut short)
      assert.equal(it.answer, 'כן', it.id);
      assert.ok(!it.pattern.includes(it.until), it.id + ' stop token outside the unit');
      assert.equal(it.sequence[it.sequence.length - 1], it.until, it.id + ' stops last');
      const before = it.sequence.slice(0, -1);
      assert.ok(before.every((x, i) => x === it.pattern[i % it.pattern.length]), it.id + ' prefix follows the loop');
    }
    if (it.kind === 'count' && it.token != null) {
      // cumulative counting: the token's appearances add up over all
      // the repetitions
      assert.equal(Number(it.answer), loops.countToken(it.pattern, it.token) * it.repeats, it.id + ' token count');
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
    assert.equal(adaptive.isCorrect(it.answer, it.answer, it), true, it.id);
  }
});

test('edge cases: one per answer type', () => {
  // string answer: a wrong note is wrong, and a non-tiling sequence has no loop unit
  assert.equal(adaptive.isCorrect('מי', 'רה'), false);
  assert.equal(loops.loopUnit(['דו', 'רה', 'מי']), null);
  assert.equal(loops.isLoop(['דו', 'רה', 'מי']), false);
  // boolean answer: the opposite word fails, and the false item's
  // sequence really is not a loop
  assert.equal(adaptive.isCorrect('לא', true), false);
  assert.equal(adaptive.isCorrect('כן', false), false);
  const falseItem = items.find((it) => it.answer === 'לא');
  assert.equal(loops.loopUnit(falseItem.sequence), null);
  // count answer (a number as a string): an off-by-one count fails
  assert.equal(adaptive.isCorrect('5', '6'), false);
  assert.equal(adaptive.isCorrect('6', '6'), true);
});

test('wiring: the set is reachable through banks.js', () => {
  const banks = require('../src/lib/banks');
  const inBank = banks.allItems().filter((it) => it.grade === 'ג' && it.skill === 'patterns');
  assert.equal(inBank.length, 13, 'all thirteen loops items ship in the bank');
  // the bank copies carry the set's prompts and answers, in order
  assert.deepEqual(inBank.map((it) => it.prompt), items.map((it) => it.prompt));
  assert.deepEqual(inBank.map((it) => String(it.answer)), items.map((it) => String(it.answer)));
  for (const it of inBank) {
    assert.equal(it.standard, banks.ST.PATTERN);
    assert.ok(it.id.startsWith('ג-patterns-'), it.id);
    assert.equal(adaptive.isCorrect(typeof it.answer === 'boolean' ? (it.answer ? 'כן' : 'לא') : it.answer, it.answer, it), true, it.id);
  }
  // practice can actually reach them under the grade-3 patterns skill
  assert.equal(banks.practiceItems(['patterns'], 'ג').length, 13);
  assert.ok(banks.skillsForGrade('ג').includes('patterns'));
});
