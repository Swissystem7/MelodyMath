const test = require('node:test');
const assert = require('node:assert/strict');
const focusGame = require('../src/lib/focusGame');

test('same seed and level always produce the exact same round', () => {
  const first = focusGame.createFocusRound(42, 3);
  const second = focusGame.createFocusRound(42, 3);
  assert.deepEqual(first, second);

  const strFirst = focusGame.createFocusRound('melody-seed', 2);
  const strSecond = focusGame.createFocusRound('melody-seed', 2);
  assert.deepEqual(strFirst, strSecond);
});

test('different seeds produce different rounds', () => {
  const rounds = [1, 2, 3, 4, 5].map((seed) =>
    JSON.stringify(focusGame.createFocusRound(seed, 3)),
  );
  const unique = new Set(rounds);
  assert.ok(unique.size > 1, 'expected distinct seeds to produce varied rounds');
  assert.notDeepEqual(
    focusGame.createFocusRound(101, 2),
    focusGame.createFocusRound(202, 2),
  );
});

test('item count equals 4 + level for every level 1..5', () => {
  for (let level = 1; level <= 5; level += 1) {
    const round = focusGame.createFocusRound(7, level);
    assert.equal(round.level, level);
    assert.equal(round.items.length, 4 + level);
  }
});

test('each round has exactly one odd item at oddIndex and all others identical', () => {
  for (let level = 1; level <= 5; level += 1) {
    for (let seed = 0; seed < 5; seed += 1) {
      const round = focusGame.createFocusRound(seed, level);
      assert.ok(
        Number.isInteger(round.oddIndex) &&
          round.oddIndex >= 0 &&
          round.oddIndex < round.items.length,
      );
      const oddItem = round.items[round.oddIndex];
      const others = round.items.filter((_, idx) => idx !== round.oddIndex);
      assert.ok(typeof oddItem === 'string' && oddItem.length > 0);
      assert.ok(others.every((item) => item === others[0]));
      assert.notEqual(oddItem, others[0]);
    }
  }
});

test('level is clamped to integer range 1..5', () => {
  assert.equal(focusGame.createFocusRound(1, 0).level, 1);
  assert.equal(focusGame.createFocusRound(1, -10).level, 1);
  assert.equal(focusGame.createFocusRound(1, 6).level, 5);
  assert.equal(focusGame.createFocusRound(1, 99).level, 5);
  assert.equal(focusGame.createFocusRound(1, 2.6).level, 3);
  assert.equal(focusGame.createFocusRound(1, Number.NaN).level, 1);
});

test('timeLimitMs equals 12000 - level * 1500 for each level', () => {
  const expected = {
    1: 10500,
    2: 9000,
    3: 7500,
    4: 6000,
    5: 4500,
  };
  for (let level = 1; level <= 5; level += 1) {
    const round = focusGame.createFocusRound(11, level);
    assert.equal(round.timeLimitMs, expected[level]);
  }
});

test('scoreFocusAnswer scores correct answers with base points and speed bonus', () => {
  const round = focusGame.createFocusRound(5, 3);
  const halfTime = round.timeLimitMs / 2;
  const result = focusGame.scoreFocusAnswer(round, round.oddIndex, halfTime);
  assert.deepEqual(result, { correct: true, points: 35, timedOut: false });
});

test('scoreFocusAnswer enforces speed bonus bounds and linear floor decay', () => {
  const round = focusGame.createFocusRound(9, 2);
  // Instant answer: full 10 bonus + 20 base = 30
  assert.deepEqual(focusGame.scoreFocusAnswer(round, round.oddIndex, 0), {
    correct: true,
    points: 30,
    timedOut: false,
  });
  // Exactly at time limit: 0 bonus + 20 base = 20 (not timed out)
  assert.deepEqual(
    focusGame.scoreFocusAnswer(round, round.oddIndex, round.timeLimitMs),
    {
      correct: true,
      points: 20,
      timedOut: false,
    },
  );
  // 1 ms past instant: bonus floors to 9 -> 29 points
  assert.deepEqual(focusGame.scoreFocusAnswer(round, round.oddIndex, 1), {
    correct: true,
    points: 29,
    timedOut: false,
  });
});

test('scoreFocusAnswer returns zero points for wrong choice within time limit', () => {
  const round = focusGame.createFocusRound(13, 4);
  const wrongIndex = (round.oddIndex + 1) % round.items.length;
  assert.deepEqual(focusGame.scoreFocusAnswer(round, wrongIndex, 500), {
    correct: false,
    points: 0,
    timedOut: false,
  });
});

test('scoreFocusAnswer marks timedOut when elapsedMs exceeds timeLimitMs', () => {
  const round = focusGame.createFocusRound(17, 5);
  assert.deepEqual(
    focusGame.scoreFocusAnswer(round, round.oddIndex, round.timeLimitMs + 1),
    {
      correct: false,
      points: 0,
      timedOut: true,
    },
  );
});

test('scoreFocusAnswer handles invalid inputs safely', () => {
  const round = focusGame.createFocusRound(21, 2);
  const invalid = { correct: false, points: 0, timedOut: false };

  assert.deepEqual(focusGame.scoreFocusAnswer(null, 0, 100), invalid);
  assert.deepEqual(focusGame.scoreFocusAnswer({}, 0, 100), invalid);
  assert.deepEqual(focusGame.scoreFocusAnswer(round, -1, 100), invalid);
  assert.deepEqual(
    focusGame.scoreFocusAnswer(round, round.items.length, 100),
    invalid,
  );
  assert.deepEqual(focusGame.scoreFocusAnswer(round, 1.5, 100), invalid);
  assert.deepEqual(
    focusGame.scoreFocusAnswer(round, round.oddIndex, -10),
    invalid,
  );
  assert.deepEqual(
    focusGame.scoreFocusAnswer(round, round.oddIndex, Number.NaN),
    invalid,
  );
  assert.deepEqual(
    focusGame.scoreFocusAnswer(round, round.oddIndex, Number.POSITIVE_INFINITY),
    invalid,
  );
});

test('nextFocusLevel steps up after 3 correct, down after 2 wrong, stays otherwise, and respects 1..5 bounds', () => {
  assert.equal(focusGame.nextFocusLevel(2, [true, true, true]), 3);
  assert.equal(focusGame.nextFocusLevel(2, [false, true, true, true]), 3);
  assert.equal(focusGame.nextFocusLevel(5, [true, true, true]), 5);

  assert.equal(focusGame.nextFocusLevel(3, [false, false]), 2);
  assert.equal(focusGame.nextFocusLevel(3, [true, false, false]), 2);
  assert.equal(focusGame.nextFocusLevel(1, [false, false]), 1);

  assert.equal(focusGame.nextFocusLevel(3, [true, true]), 3);
  assert.equal(focusGame.nextFocusLevel(3, [false]), 3);
  assert.equal(focusGame.nextFocusLevel(3, [true, true, false]), 3);
  assert.equal(focusGame.nextFocusLevel(3, []), 3);
  assert.equal(focusGame.nextFocusLevel(3, null), 3);
  assert.equal(focusGame.nextFocusLevel(0, []), 1);
  assert.equal(focusGame.nextFocusLevel(9, []), 5);
});
