// The fade ladder moves a times-table fact from the full groove, to a short
// groove from an anchor fact, to recall with no sound.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../src/lib/music/fadeLadder.js');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const answers = (ladder, key, list) => list.reduce((l, right) => L.record(l, key, right), ladder);
const memory = (raw) => {
  const m = new Map(raw === undefined ? [] : [[L.STORAGE_KEY, raw]]);
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) };
};

test('every fact starts at the closest anchor and walks to its own product', () => {
  for (let factor = 2; factor <= 10; factor++) {
    for (let k = 1; k <= 10; k++) {
      const p = L.anchorPlan(factor, k);
      const name = L.factKey(factor, k);
      assert.equal(p.path.length, p.steps + 1, name);
      assert.equal(p.path[0], factor * p.anchorK, name);
      assert.equal(p.path.at(-1), factor * k, name);
      assert.ok([1, 2, 5, 10].every((a) => Math.abs(a - k) >= p.steps), name);
      assert.equal(p.direction, k > p.anchorK ? 'up' : k < p.anchorK ? 'down' : 'none', name);
      p.path.slice(1).forEach((v, i) => assert.equal(Math.abs(v - p.path[i]), factor, name));
    }
  }
  assert.deepEqual(L.anchorPlan(7, 8), { anchorK: 10, direction: 'down', steps: 2, path: [70, 63, 56] });
  assert.deepEqual(L.anchorPlan(6, 3), { anchorK: 2, direction: 'up', steps: 1, path: [12, 18] });
  assert.deepEqual(L.anchorPlan(4, 5), { anchorK: 5, direction: 'none', steps: 0, path: [20] });
  [[1, 3], [11, 3], [4, 0], [4, 11], [4, 2.5], [undefined, 3]].forEach(([f, k]) => assert.equal(L.anchorPlan(f, k), null));
});

test('a tie between two anchors goes to the lower one', () => {
  assert.equal(L.nearestAnchor(3, [5, 1]), 1);
  assert.equal(L.nearestAnchor(6, [2, 10]), 2);
});

test('two right answers move a fact up, a wrong one moves it back one stage', () => {
  const start = L.initialLadder();
  assert.deepEqual(start, {});
  assert.equal(L.stageOf(start, '7x8'), 1);
  const one = L.record(start, '7x8', true);
  assert.deepEqual(start, {}, 'the given ladder is not changed');
  assert.deepEqual(one['7x8'], { stage: 1, okAtStage: 1, recent: [true], inARow: 0 });
  const two = L.record(one, '7x8', true);
  assert.deepEqual(two['7x8'], { stage: 2, okAtStage: 0, recent: [true, true], inARow: 0 });
  assert.equal(one['7x8'].stage, 1);
  const three = answers(two, '7x8', [true, true]);
  assert.equal(L.stageOf(three, '7x8'), 3);
  assert.equal(L.stageOf(answers(three, '7x8', [true, true, true, true]), '7x8'), 3, 'three is the last stage');
  assert.equal(L.stageOf(three, '7x7'), 1, 'other facts stay where they are');

  const back = L.record(three, '7x8', false);
  assert.deepEqual([back['7x8'].stage, back['7x8'].okAtStage, back['7x8'].inARow], [2, 0, 0]);
  const again = L.record(L.record(two, '7x8', true), '7x8', false);
  assert.deepEqual([again['7x8'].stage, again['7x8'].okAtStage], [1, 0]);
  assert.equal(L.stageOf(L.record(again, '7x8', false), '7x8'), 1, 'stage 1 is the floor');
  assert.equal(L.stageOf(answers(start, '7x8', [true, false, true]), '7x8'), 2, 'the two right answers need not be in a row');
  assert.deepEqual(L.record(start, '7x99', true), {}, 'a fact outside the table is not kept');
});

test('a fact is remembered after three right answers in a row with no sound', () => {
  const silent = answers({}, '6x7', [true, true, true, true]);
  assert.equal(L.isRemembered(silent, '6x7'), false, 'the answer that opens stage 3 does not count');
  const two = answers(silent, '6x7', [true, true]);
  assert.equal(L.isRemembered(two, '6x7'), false);
  const three = L.record(two, '6x7', true);
  assert.equal(L.isRemembered(three, '6x7'), true);
  assert.deepEqual(L.columnSummary(three, 6), { remembered: 1, total: 10 });
  assert.deepEqual(L.columnSummary(three, 7), { remembered: 0, total: 10 });
  const slip = L.record(three, '6x7', false);
  assert.equal(L.isRemembered(slip, '6x7'), false);
  assert.equal(slip['6x7'].inARow, 0);
});

test('a fact is hard while two of its last five answers were wrong', () => {
  assert.equal(L.isHard({}, '8x7'), false);
  assert.equal(L.isHard(answers({}, '8x7', [false]), '8x7'), false);
  const hard = answers({}, '8x7', [false, false, true, true, true]);
  assert.equal(L.isHard(hard, '8x7'), true);
  const later = L.record(hard, '8x7', true);
  assert.equal(later['8x7'].recent.length, 5);
  assert.equal(L.isHard(later, '8x7'), false, 'the oldest answer drops out');
});

test('stage 3 mixes the column by seed, with hard facts twice and never next to each other', () => {
  const at3 = { stage: 3, okAtStage: 0, recent: [true, true], inARow: 0 };
  const hard3 = { stage: 3, okAtStage: 0, recent: [false, false, true], inARow: 0 };
  const build = (easy, hard) => {
    const l = { '7x1': { stage: 2, okAtStage: 0, recent: [], inARow: 0 }, '8x2': at3 };
    easy.forEach((k) => { l['7x' + k] = at3; });
    hard.forEach((k) => { l['7x' + k] = hard3; });
    return l;
  };
  const cases = [[[3], [8]], [[], [6, 8]], [[2, 4, 9], [6, 7, 8]], [[], [2, 3, 4, 5, 6, 7, 8, 9, 10]]];
  for (const [easy, hard] of cases) {
    const ladder = build(easy, hard);
    for (let seed = 0; seed < 200; seed++) {
      const order = L.stage3Order(ladder, 7, seed);
      assert.deepEqual(order, L.stage3Order(ladder, 7, seed), 'the same seed gives the same order');
      assert.deepEqual(order.slice().sort((a, b) => a - b), easy.concat(hard, hard).sort((a, b) => a - b));
      order.slice(1).forEach((k, i) => assert.notEqual(k, order[i], 'seed ' + seed + ': ' + order));
    }
  }
  const mixed = new Set(Array.from({ length: 20 }, (_, seed) => L.stage3Order(build([2, 4, 5, 9], []), 7, seed).join()));
  assert.ok(mixed.size > 5, 'different seeds give different orders');
  assert.deepEqual(L.stage3Order(build([], [8]), 7, 1), [8], 'a single hard fact cannot be spread out');
  assert.deepEqual(L.stage3Order({}, 7, 1), []);
});

test('the ladder is saved and read back, and broken storage starts fresh', () => {
  const s = memory();
  const ladder = answers({}, '9x10', [true, true, false]);
  assert.equal(L.save(s, ladder), true);
  assert.deepEqual(L.load(s), ladder);
  ['{oops', 'null', '7', '"x"', '[]', '{}'].forEach((raw) => assert.deepEqual(L.load(memory(raw)), {}, raw));
  const dirty = '{"__proto__":{"stage":3},"constructor":{"stage":3},"7x99":{"stage":2},"7x2":{"stage":9},"7x3":{"stage":"2"},"7x4":null,' +
    '"7x5":{"stage":2,"okAtStage":50,"recent":[true,1,"x",false],"inARow":4},"7x6":{"stage":3,"okAtStage":-1,"recent":"no","inARow":1.5}}';
  assert.deepEqual(L.load(memory(dirty)), {
    '7x5': { stage: 2, okAtStage: 1, recent: [true, false], inARow: 0 },
    '7x6': { stage: 3, okAtStage: 0, recent: [], inARow: 0 },
  });
  assert.equal(L.stageOf({}, 'constructor'), 1);
  assert.equal(L.stageOf({}, '__proto__'), 1);
  const denied = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.deepEqual(L.load(denied), {});
  assert.equal(L.save(denied, ladder), false);
  assert.deepEqual(L.load(null), {});
  assert.equal(L.save(null, ladder), false);
});

test('the content is frozen, and the page loads the file before the groove screen', () => {
  assert.ok(Object.isFrozen(L.DATA) && Object.isFrozen(L.DATA.anchors_k) && Object.isFrozen(L.DATA.strings_he));
  assert.deepEqual(L.DATA.anchors_k, [1, 2, 5, 10]);
  assert.doesNotMatch(JSON.stringify(L.DATA), /שולט/);
  const html = read('index.html');
  const at = html.indexOf('<script src="src/lib/music/fadeLadder.js"></script>');
  assert.ok(at > 0 && at < html.indexOf('<script src="src/components/TimesTableGroove.js"></script>'));
  assert.ok(read('sw.js').includes("'./src/lib/music/fadeLadder.js'"));
});
