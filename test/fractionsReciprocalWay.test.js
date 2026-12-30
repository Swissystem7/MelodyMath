'use strict';
// The two grade-ו׳ reciprocal items carried a shared note about the reciprocal
// of a quarter — an explanation on another exercise's numbers. Each item now
// has a way of its own, told on its own numbers, and the check compares the
// way against the item: every number in the way must belong to the exercise
// (its prompt, or the whole bar the pair cancels to), and the way must not
// hand over the answer.
const test = require('node:test');
const assert = require('node:assert/strict');
const banks = require('../src/lib/banks');
const { ownWay } = require('../src/lib/ownWay');

const items = banks.GRADES.flatMap((g) => banks.itemsForGrade(g));
const byId = (id) => items.find((it) => it.id === id);
const numbers = (s) => String(s).match(/\d+(?:\.\d+)?/g) || [];

test('each reciprocal item has a way on its own numbers', () => {
  for (const id of ['ו-fractions-1103', 'ו-fractions-1104']) {
    const it = byId(id);
    const w = ownWay(it);
    assert.ok(w, id + ' has an ownWay');
    const allowed = new Set([...numbers(it.prompt), '1']);
    for (const n of numbers(w.text)) {
      assert.ok(allowed.has(n), `${id}: the way says ${n}, which is not one of the exercise's numbers (${it.prompt})`);
    }
  }
});

test('the chain item is taught through its own reciprocal pair', () => {
  const it = byId('ו-fractions-1103');
  const w = ownWay(it);
  assert.ok(w.text.includes('3/4') && w.text.includes('4/3'), 'the way names the pair 3/4 and 4/3');
  // The pair really does cancel to one whole bar — the claim the way makes.
  assert.equal(3 / 4 * (4 / 3), 1);
});

test('the reciprocal question is taught the flip, not handed its answer', () => {
  const it = byId('ו-fractions-1104');
  const w = ownWay(it);
  assert.ok(w.text.includes('1/3'), 'the way works on the item’s own fraction');
  const withoutTheFraction = w.text.split('1/3').join('');
  assert.ok(!numbers(withoutTheFraction).includes(String(it.answer)), 'no standalone answer number outside the fraction itself');
});
