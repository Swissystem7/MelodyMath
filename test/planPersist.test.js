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

const ctx = { PLAN_TTL_MS: undefined, PLAN_FUTURE_SKEW_MS: undefined };
vm.createContext(ctx);
vm.runInContext(extractConst('PLAN_TTL_MS').replace(/^/, 'PLAN_TTL_MS = '), ctx);
vm.runInContext(extractConst('PLAN_FUTURE_SKEW_MS').replace(/^/, 'PLAN_FUTURE_SKEW_MS = '), ctx);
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

// ---------- the four data-loss fixes ----------
// The review found four ways the store itself could lose the plan:
// a failed restore deleted the record, a refused save was silent,
// a stale tab could overwrite newer progress, and a 60-second
// clock tolerance voided restores over a small clock shift. Each
// fix has a test here, run against the real functions extracted
// from index.html with stub storage and document.
function makeStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}
function makeDocument() {
  const created = [];
  return {
    created,
    getElementById: () => null,
    createElement: (tag) => {
      const el = { tagName: tag, id: '', className: '', hidden: true, textContent: '', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } };
      created.push(el);
      return el;
    },
    querySelector: () => null,
    body: { appendChild: () => {} },
  };
}
function makeSaveCtx() {
  const c = { localStorage: makeStorage(), document: makeDocument(), planSnapshot: () => null };
  vm.createContext(c);
  for (const n of ['PLAN_STORE_KEY', 'PLAN_BAD_KEY', 'PLAN_TTL_MS', 'PLAN_FUTURE_SKEW_MS']) {
    vm.runInContext(extractConst(n).replace(/^/, n + ' = '), c);
  }
  const decl = indexHtml.match(/let planSaveFailed\s*=\s*false;/);
  assert.ok(decl, 'the in-memory save-failure flag is declared in index.html');
  vm.runInContext(decl[0], c);
  for (const n of ['planStoredAt', 'notePlanSaveFailure', 'savePlanState', 'quarantinePlanState', 'cleanPlanState', 'planRestoreSteps', 'restorePlanState']) {
    vm.runInContext(extractFn(n), c);
  }
  return c;
}

test('a torn or expired plan state is set aside under mm-plan-v1-bad, never deleted', () => {
  const c = makeSaveCtx();
  const st = c.localStorage;
  st.setItem('mm-plan-v1', '{torn json');
  c.restorePlanState();
  assert.equal(st.getItem('mm-plan-v1'), null, 'the live key is freed, so the page starts clean');
  assert.equal(st.getItem('mm-plan-v1-bad'), '{torn json', 'the torn copy survives untouched');
  const expired = JSON.stringify(planSnapshotFrom(state(), NOW - TTL - 1));
  st.setItem('mm-plan-v1', expired);
  c.restorePlanState();
  assert.equal(st.getItem('mm-plan-v1'), null, 'an expired record leaves the live key too');
  assert.equal(st.getItem('mm-plan-v1-bad'), expired, 'and it is set aside, not destroyed');
  // When even the backup write is refused, the original stays where it was.
  const stubborn = { getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem: () => { throw new Error('must not be reached'); } };
  c.localStorage = stubborn;
  assert.equal(c.quarantinePlanState('precious'), false, 'the move reports its failure');
  const src = extractFn('restorePlanState');
  assert.ok(src.includes('quarantinePlanState(raw)'), 'a failed restore sets the copy aside');
  assert.ok(!src.includes('clearPlanState'), 'a failed restore never deletes');
});

test('a save that storage refuses raises the flag and shows one quiet notice', () => {
  const c = makeSaveCtx();
  c.localStorage = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: () => {} };
  c.planSnapshot = () => ({ v: 1, at: 5_000 });
  c.savePlanState();
  assert.equal(vm.runInContext('planSaveFailed', c), true, 'the in-memory flag is up');
  assert.equal(c.document.created.length, 1, 'exactly one notice element is made');
  assert.match(c.document.created[0].textContent, /ההתקדמות לא נשמרת במכשיר הזה/, 'the notice says progress is not being saved on this device');
  assert.equal(c.document.created[0].hidden, false, 'and it is shown — quietly, in the page, no popup');
  c.savePlanState();
  assert.equal(c.document.created.length, 1, 'a second failure does not stack another notice');
});

test('a stale tab cannot overwrite a newer saved plan', () => {
  const c = makeSaveCtx();
  const st = c.localStorage;
  const newer = JSON.stringify({ v: 1, at: 2_000, grade: 'ו', ans: [{ skill: 'fractions', correct: true }] });
  st.setItem('mm-plan-v1', newer);
  c.planSnapshot = () => ({ v: 1, at: 1_000, grade: 'ו', ans: [{ skill: 'fractions', correct: false }] });
  c.savePlanState();
  assert.equal(st.getItem('mm-plan-v1'), newer, 'the newer record is left untouched');
  c.planSnapshot = () => ({ v: 1, at: 3_000, grade: 'ו', ans: [{ skill: 'fractions', correct: false }] });
  c.savePlanState();
  assert.equal(JSON.parse(st.getItem('mm-plan-v1')).at, 3_000, 'a genuinely newer snapshot still saves');
});

test('the clock tolerance is five minutes: a small clock shift does not void the plan', () => {
  const skew = vm.runInContext('(' + extractConst('PLAN_FUTURE_SKEW_MS') + ')', vm.createContext({}));
  assert.equal(skew, 5 * 60 * 1000, 'the tolerance constant is five minutes');
  const good = planSnapshotFrom(state(), NOW);
  assert.ok(cleanPlanState({ ...good, at: NOW + 4 * 60_000 }, NOW), 'four minutes ahead of the clock still restores');
  assert.equal(cleanPlanState({ ...good, at: NOW + 6 * 60_000 }, NOW), null, 'six minutes ahead is beyond the tolerance');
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
