const test = require('node:test');
const assert = require('node:assert/strict');
const RF = require('../src/lib/rhythmFill');
const fs = require('node:fs');
const path = require('node:path');

test('fractions are exact rationals: reduced, integer-only, no floats', () => {
  assert.deepEqual(RF.frac(2, 4), { n: 1, d: 2 });
  assert.deepEqual(RF.frac(6, 8), { n: 3, d: 4 });
  assert.deepEqual(RF.frac(0, 7), { n: 0, d: 1 });
  assert.deepEqual(RF.addFrac(RF.frac(1, 2), RF.frac(1, 4)), { n: 3, d: 4 });
  // the float trap: 0.1-style drift can never appear — quarters sum to exactly 1
  let total = { n: 0, d: 1 };
  for (let i = 0; i < 4; i++) total = RF.addFrac(total, RF.frac(1, 4));
  assert.deepEqual(total, { n: 1, d: 1 });
  assert.equal(RF.cmpFrac(RF.frac(3, 4), RF.frac(1, 1)), -1);
  assert.equal(RF.cmpFrac(RF.frac(5, 4), RF.frac(1, 1)), 1);
  assert.equal(RF.cmpFrac(RF.frac(2, 4), RF.frac(1, 2)), 0);
  assert.equal(RF.fracToString(RF.frac(5, 4)), '5/4');
  assert.equal(RF.fracToString(RF.frac(4, 4)), '1');
});

test('the three notes are worth exactly 1, 1/2 and 1/4 of the bar', () => {
  assert.deepEqual(RF.sumNotes(['whole']), { n: 1, d: 1 });
  assert.deepEqual(RF.sumNotes(['half']), { n: 1, d: 2 });
  assert.deepEqual(RF.sumNotes(['quarter']), { n: 1, d: 4 });
  assert.equal(RF.eighthsOf(['whole']), 8);
  assert.equal(RF.eighthsOf(['half', 'quarter']), 6);
  assert.equal(RF.sumNotes(['bogus']), null);
});

test('verdicts: exact, under and over — with the exact difference', () => {
  assert.deepEqual(RF.verdict(['half', 'quarter', 'quarter']), { state: 'exact', sum: { n: 1, d: 1 }, diff: { n: 0, d: 1 } });
  assert.deepEqual(RF.verdict(['quarter', 'quarter', 'quarter', 'quarter']).state, 'exact');
  assert.deepEqual(RF.verdict(['half', 'half']).state, 'exact');
  const under = RF.verdict(['half', 'quarter']);
  assert.equal(under.state, 'under');
  assert.deepEqual(under.diff, { n: 1, d: 4 });
  const over = RF.verdict(['whole', 'quarter']);
  assert.equal(over.state, 'over');
  assert.deepEqual(over.diff, { n: 1, d: 4 });
  assert.equal(RF.verdict([]).state, 'under');
  assert.deepEqual(RF.verdict([]).diff, { n: 1, d: 1 });
});

test('eight rounds, each honestly solvable to exactly 1', () => {
  assert.equal(RF.ROUNDS.length, 8);
  for (const round of RF.ROUNDS) {
    for (const id of round.given) assert.ok(RF.noteOf(id), `unknown note ${id}`);
    const v = RF.verdict(round.given);
    assert.ok(v.state === 'under' || v.state === 'exact', 'a round never starts over-full');
    // the missing part is always a sum of the three notes (multiples of 1/4)
    assert.equal(v.diff.d === 1 || v.diff.d === 2 || v.diff.d === 4, true, `diff ${RF.fracToString(v.diff)} is reachable`);
  }
});

test('scoring rewards a first-check solve most', () => {
  assert.equal(RF.pointsFor(1), 100);
  assert.equal(RF.pointsFor(2), 60);
  assert.equal(RF.pointsFor(3), 30);
  assert.equal(RF.pointsFor(9), 30);
});

test('the screen loads the module and offers the three notes and a check', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'rhythm-fill.html'), 'utf8');
  assert.match(html, /src\/lib\/rhythmFill\.js/);
  assert.match(html, /id="bar"/);
  assert.match(html, /id="check"/);
  assert.match(html, /data-note="whole"/);
  assert.match(html, /data-note="half"/);
  assert.match(html, /data-note="quarter"/);
});
