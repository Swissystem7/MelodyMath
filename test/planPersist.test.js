'use strict';
// The diagnosis report, its path, and the personal practice that
// opens from it (the rm flow in index.html) now survive a reload,
// in the same spirit as the SongHome round (#1213): the state is
// saved locally, a torn or expired copy is ignored in silence, and
// a restore lands on the first unanswered item — never back on an
// answer screen. The live regression of 31.12.2026 (stage B) found
// the gap: refresh mid-practice lost the practice AND the report.
// These tests lock the stored form and the restore decisions; the
// wiring into rmReport/rpRender/rpCheck is locked statically.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function extractFn(name) {
  const start = indexHtml.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name + ' found in index.html');
  let depth = 0;
  for (let i = indexHtml.indexOf('{', start); i < indexHtml.length; i++) {
    if (indexHtml[i] === '{') depth++;
    else if (indexHtml[i] === '}') { depth--; if (depth === 0) return indexHtml.slice(start, i + 1); }
  }
  throw new Error('unbalanced braces in ' + name);
}
function extractConst(name) {
  const m = indexHtml.match(new RegExp(name + '\\s*=\\s*([^;,]+)'));
  assert.ok(m, name + ' found in index.html');
  return m[1].trim();
}

const ctx = { PLAN_TTL_MS: undefined };
vm.createContext(ctx);
vm.runInContext(extractConst('PLAN_TTL_MS').replace(/^/, 'PLAN_TTL_MS = '), ctx);
for (const n of ['planSnapshotFrom', 'cleanPlanState', 'planRestoreSteps']) vm.runInContext(extractFn(n), ctx);
const { planSnapshotFrom, cleanPlanState, planRestoreSteps } = ctx;
const TTL = ctx.PLAN_TTL_MS;
const NOW = 1_800_000_000_000;

const state = (over = {}) => ({
  grade: 'ו', inPlan: true, step: 0,
  ans: [{ skill: 'fractions', correct: false }, { skill: 'fractions', correct: true }, { skill: 'percent', correct: false }],
  steps: [
    { skill: 'fractions', level: 1, history: [{ id: 'ו-fractions-1', correct: true }], lastId: 'ו-fractions-1', currentId: 'ו-fractions-2', answered: false },
    { skill: 'percent', level: 1, history: [], lastId: null, currentId: null, answered: false },
  ],
  ...over,
});

test('a plan snapshot stores the report answers and the practice state, nothing else', () => {
  const s = planSnapshotFrom(state(), NOW);
  assert.equal(s.v, 1);
  assert.equal(s.grade, 'ו');
  assert.equal(s.ans.length, 3, 'the diagnosis answers — the report is rebuilt from them');
  assert.equal(s.steps[0].history.length, 1, 'the practice score so far');
  assert.equal(s.steps[0].currentId, 'ו-fractions-2', 'the item on screen');
  assert.equal(planSnapshotFrom(state({ ans: [] }), NOW), null, 'no diagnosis, no snapshot');
});

test('a torn, foreign or expired plan state is nothing', () => {
  const good = planSnapshotFrom(state(), NOW);
  assert.ok(cleanPlanState(good, NOW + 60_000), 'a fresh state validates');
  assert.equal(cleanPlanState({ ...good, at: NOW - TTL - 1 }, NOW), null, 'older than the TTL');
  assert.equal(cleanPlanState({ ...good, v: 2 }, NOW), null, 'another version');
  assert.equal(cleanPlanState({ ...good, ans: [] }, NOW), null, 'no answers, no report');
  assert.equal(cleanPlanState({ ...good, ans: [{ skill: 'fractions', correct: 'yes' }] }, NOW), null, 'a non-boolean verdict');
  assert.equal(cleanPlanState({ ...good, steps: [{ skill: 'fractions', level: 9, history: [], lastId: null, currentId: null }] }, NOW), null, 'a level the app never uses');
  assert.equal(cleanPlanState({ ...good, steps: [{ skill: 'fractions', level: 1, history: [{ id: 7, correct: true }], lastId: null, currentId: null }] }, NOW), null, 'a non-string item id');
  assert.equal(cleanPlanState(null, NOW), null);
  assert.equal(cleanPlanState('junk', NOW), null);
});

test('a restore lands on the first unanswered item of the step in progress', () => {
  const saved = cleanPlanState(planSnapshotFrom(state(), NOW), NOW);
  const dec0 = planRestoreSteps(saved, 6);
  assert.equal(dec0.stepIndex, 0);
  assert.equal(dec0.inPlan, true);
  assert.equal(dec0.forcedId, 'ו-fractions-2',
    'an open question is restored by its id — the pick is seeded by the clock, so the id is the only faithful handle');
  const answered = cleanPlanState(planSnapshotFrom(state({
    steps: [{ ...state().steps[0], answered: true }, state().steps[1]],
  }), NOW), NOW);
  assert.equal(planRestoreSteps(answered, 6).forcedId, null,
    'an answered question is not re-presented: its verdict is already in the history, the next pick follows');
});

test('a restore skips a finished step, and a finished plan opens no practice', () => {
  const six = Array.from({ length: 6 }, (_, i) => ({ id: 'ו-fractions-' + i, correct: true }));
  const saved = cleanPlanState(planSnapshotFrom(state({
    steps: [{ ...state().steps[0], history: six, currentId: null }, state().steps[1]],
  }), NOW), NOW);
  const dec = planRestoreSteps(saved, 6);
  assert.equal(dec.stepIndex, 1, 'the finished step is behind us');
  assert.equal(dec.inPlan, true);
  const allDone = cleanPlanState(planSnapshotFrom(state({
    steps: [{ ...state().steps[0], history: six, currentId: null }, { ...state().steps[1], history: six, currentId: null }],
  }), NOW), NOW);
  assert.equal(planRestoreSteps(allDone, 6).inPlan, false, 'nothing left to practice — the report alone comes back');
});

test('the rm flow is wired to save and restore the plan', () => {
  assert.match(indexHtml, /PLAN_STORE_KEY\s*=\s*'mm-plan-v1'/, 'its own store key, beside the song store');
  assert.ok(extractFn('rmReport').includes('savePlanState'), 'the report saves itself when it is rendered');
  assert.ok(extractFn('rpRender').includes('savePlanState'), 'every presented question saves');
  assert.ok(extractFn('rpRender').includes('rpForcedId'), 'and a restore can force the very item that was on screen');
  assert.ok(extractFn('rpCheck').includes('savePlanState'), 'every settled answer saves');
  assert.ok(extractFn('restorePlanState').includes('rmReport'), 'a restore rebuilds the report from the saved answers');
  assert.match(indexHtml, /addEventListener\('DOMContentLoaded',\s*restorePlanState\)/, 'and runs on load');
});
