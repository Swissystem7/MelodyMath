// Home practice settings: which times tables, division or not, minutes a day.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const P = require('../src/lib/practiceLimits.js');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const ALL = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const CORE = [2, 4, 5, 10];
const DEFAULTS = { tables: ALL, division: true, dailyMinutes: 0 };
const MIN = 60000;
const memory = (entries) => {
  const m = new Map(Object.entries(entries || {}));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) };
};

test('settings that were never saved change nothing', () => {
  [undefined, null, 7, 'x', [], {}].forEach((raw) => assert.deepEqual(P.normalize(raw), DEFAULTS));
  assert.deepEqual(P.load(memory()), DEFAULTS);
  assert.deepEqual(P.load(), DEFAULTS, 'no storage at all');
  assert.deepEqual(P.allowedFactors(P.load(memory()), ALL), ALL);
  assert.equal(P.divisionAllowed(P.load(memory())), true);
});

test('settings are cleaned: tables 2 to 10 once each in order, a yes or no, a listed number of minutes', () => {
  const tables = (list) => P.normalize({ tables: list }).tables;
  assert.deepEqual(tables([7, 3, 7, 3]), [3, 7]);
  assert.deepEqual(tables([11, 1, 0, -2, 4.5, 4]), [4]);
  assert.deepEqual(tables(['7', '10', 'x', '', null, true, [3]]), [7, 10], 'form values count, junk does not');
  assert.deepEqual(tables([]), ALL, 'at least one table, else all of them');
  assert.deepEqual(tables([11]), ALL);
  assert.deepEqual(tables('7'), ALL);
  assert.equal(P.normalize({ division: false }).division, false);
  assert.equal(P.normalize({ division: 'no' }).division, true);
  [10, 15, 20, 30, 0].forEach((m) => assert.equal(P.normalize({ dailyMinutes: m }).dailyMinutes, m));
  assert.equal(P.normalize({ dailyMinutes: '15' }).dailyMinutes, 15);
  [12, -10, 1e9, NaN, 'x', null].forEach((m) => assert.equal(P.normalize({ dailyMinutes: m }).dailyMinutes, 0));
  P.normalize({}).tables.push(99);
  assert.deepEqual(P.normalize({}).tables, ALL, 'a caller cannot change the defaults');
});

test('a chosen table that the grade gate keeps closed stays closed', () => {
  assert.deepEqual(P.allowedFactors({ tables: [2, 3, 4, 7] }, CORE), [2, 4]);
  assert.deepEqual(P.allowedFactors({ tables: [7, 8] }, CORE), CORE, 'nothing left: the open tables, never an empty list');
  assert.deepEqual(P.allowedFactors({ tables: ALL }, []), []);
  for (let bits = 1; bits < 512; bits++) {
    const allowed = P.allowedFactors({ tables: ALL.filter((_, i) => bits & (1 << i)) }, CORE);
    assert.ok(allowed.length > 0 && allowed.every((f) => CORE.includes(f)));
  }
  const gate = CORE.slice();
  P.allowedFactors({ tables: [7] }, gate).push(99);
  assert.deepEqual(gate, CORE, 'the gate list is not changed');
});

test('practice time adds up within a day and starts again the next day', () => {
  const none = { date: '', ms: 0 };
  let log = P.addUsage(none, '2026-12-28', 4 * MIN);
  assert.deepEqual(none, { date: '', ms: 0 }, 'the given log is not changed');
  log = P.addUsage(log, '2026-12-28', 90 * 1000);
  assert.equal(P.minutesToday(log, '2026-12-28'), 5.5);
  assert.equal(P.minutesToday(log, '2026-12-29'), 0);
  log = P.addUsage(log, '2026-12-28', -MIN);
  log = P.addUsage(log, '2026-12-28', NaN);
  assert.equal(P.minutesToday(log, '2026-12-28'), 5.5, 'only real time counts');
  const next = P.addUsage(P.extendToday(log, '2026-12-28'), '2026-12-29', MIN);
  assert.equal(P.minutesToday(next, '2026-12-29'), 1);
  assert.equal(P.shouldStop(P.addUsage(next, '2026-12-29', 9 * MIN), '2026-12-29', { dailyMinutes: 10 }), true, 'extra time does not carry over');
});

test('practice stops at the daily minutes, and an adult adds ten more at a time', () => {
  const day = '2026-12-28';
  const at = (min) => P.addUsage(null, day, min * MIN);
  assert.equal(P.shouldStop(at(600), day, { dailyMinutes: 0 }), false, '0 is no limit');
  assert.equal(P.shouldStop(at(600), day, undefined), false);
  assert.equal(P.shouldStop(at(9.99), day, { dailyMinutes: 10 }), false);
  assert.equal(P.shouldStop(at(10), day, { dailyMinutes: 10 }), true);
  assert.equal(P.shouldStop(at(10), '2026-12-29', { dailyMinutes: 10 }), false);
  const once = P.extendToday(at(10), day);
  assert.equal(P.shouldStop(once, day, { dailyMinutes: 10 }), false);
  const used = P.addUsage(once, day, 10 * MIN);
  assert.equal(P.shouldStop(used, day, { dailyMinutes: 10 }), true, 'ten more, not more than that');
  const twice = P.extendToday(used, day, 10);
  assert.equal(P.shouldStop(P.addUsage(twice, day, 9 * MIN), day, { dailyMinutes: 10 }), false);
  assert.equal(P.shouldStop(P.addUsage(twice, day, 10 * MIN), day, { dailyMinutes: 10 }), true);
  assert.equal(P.extendToday(at(10), day, -5).extraMinutes, 0);
});

test('settings and time are saved and read back, and broken storage never throws', () => {
  const s = memory();
  assert.deepEqual(P.save(s, { tables: [7, '3'], division: false, dailyMinutes: 20, junk: 1 }), { tables: [3, 7], division: false, dailyMinutes: 20 });
  assert.deepEqual(P.load(s), { tables: [3, 7], division: false, dailyMinutes: 20 });
  const log = P.extendToday(P.addUsage(P.loadUsage(s), '2026-12-28', MIN), '2026-12-28');
  P.saveUsage(s, log);
  assert.deepEqual(P.loadUsage(s), { date: '2026-12-28', ms: MIN, extraMinutes: 10 });
  const empty = { date: '', ms: 0, extraMinutes: 0 };
  ['{oops', 'null', '[]', '5', '{"date":7,"ms":1}', '{"date":"yesterday","ms":60000}'].forEach((raw) => {
    const broken = memory({ [P.LIMITS_KEY]: raw, [P.USAGE_KEY]: raw });
    assert.deepEqual(P.load(broken), DEFAULTS, raw);
    assert.deepEqual(P.loadUsage(broken), empty, raw);
  });
  assert.deepEqual(P.loadUsage(memory({ [P.USAGE_KEY]: '{"date":"2026-12-28","ms":"9","extraMinutes":-4}' })), { date: '2026-12-28', ms: 0, extraMinutes: 0 });
  const denied = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.deepEqual(P.load(denied), DEFAULTS);
  assert.deepEqual(P.loadUsage(denied), empty);
  assert.doesNotThrow(() => { P.save(denied, DEFAULTS); P.saveUsage(denied, log); });
});

test('the module never reads the clock, and the page loads it offline too', () => {
  assert.doesNotMatch(read('src/lib/practiceLimits.js'), /Date\.now|new Date|performance\./);
  assert.ok(Object.isFrozen(P.DATA) && Object.isFrozen(P.DATA.defaults.tables));
  assert.ok(read('index.html').includes('<script src="src/lib/practiceLimits.js"></script>'));
  assert.ok(read('sw.js').includes("'./src/lib/practiceLimits.js'"));
});
