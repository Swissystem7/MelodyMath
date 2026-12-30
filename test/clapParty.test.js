const test = require('node:test');
const assert = require('node:assert/strict');
const CP = require('../src/lib/clapParty');
const fs = require('node:fs');
const path = require('node:path');

test('ten rounds of addition and subtraction, all inside 20', () => {
  assert.equal(CP.ROUNDS.length, 10);
  const ops = CP.ROUNDS.map((r) => r.op);
  assert.ok(ops.includes('+') && ops.includes('-'), 'both operations appear');
  for (const r of CP.ROUNDS) {
    assert.ok(r.a >= 1 && r.a <= 20 && r.b >= 1 && r.b <= 20, `${r.a} ${r.op} ${r.b}`);
    const ans = CP.answerOf(r);
    assert.ok(ans >= 0 && ans <= 20, `answer ${ans} within 0..20`);
    if (r.op === '-') assert.ok(r.a > r.b, 'no negative or zero-teaching subtraction');
  }
  // the round grows: the first three answers stay at 11 or under, the last is 20
  assert.ok(CP.ROUNDS.slice(0, 3).every((r) => CP.answerOf(r) <= 11));
  assert.equal(CP.answerOf(CP.ROUNDS[9]), 20);
});

test('scoring: exact is 100, one tap off is 40, anything else 0', () => {
  assert.equal(CP.scoreFor(9, 9), 100);
  assert.equal(CP.scoreFor(9, 8), 40);
  assert.equal(CP.scoreFor(9, 10), 40);
  assert.equal(CP.scoreFor(9, 5), 0);
  assert.equal(CP.scoreFor(20, 20), 100);
  assert.equal(CP.scoreFor(9, -1), 0);
});

test('the response window grows with the answer, within reason', () => {
  assert.equal(CP.responseBeats(5), 8);
  assert.equal(CP.responseBeats(10), 8);
  assert.equal(CP.responseBeats(11), 10);
  assert.equal(CP.responseBeats(15), 10);
  assert.equal(CP.responseBeats(16), 12);
  assert.equal(CP.responseBeats(20), 12);
});

test('the screen loads the module and has the tap button and the two bars', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'clap-party.html'), 'utf8');
  assert.match(html, /src\/lib\/clapParty\.js/);
  assert.match(html, /id="tapBtn"/);
  assert.match(html, /id="dotsA"/);
  assert.match(html, /id="dotsB"/);
  assert.match(html, /id="dotsMine"/);
});
