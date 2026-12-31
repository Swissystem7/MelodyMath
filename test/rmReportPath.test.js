'use strict';
// The gap report after a diagnosis (rmReport in index.html), tested the
// way classModeUi.test.js tests inline functions: the real function
// sources, extracted from index.html and run against a stub DOM.
//
// Two behaviours are locked here, both found by the live smoke test of
// 31.12.2026:
//  1. A mixed diagnosis (some answers wrong) ended with no completion
//     summary at all — the round button simply turned into "לדוח
//     הפערים" — while an all-correct run did summarize. Every run now
//     ends with an honest summary: how many correct of how many, and
//     the next step.
//  2. The report named the gaps but gave a parent no written path:
//     the learning order existed only inside the practice button.
//     The report now carries "הנתיב שלך" — the weak skills in the
//     bank's teaching order (RM_ORDER, the same order rmDiagnose sorts
//     the gaps by and rmPlan is built in), each row starting practice
//     at that skill.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const banks = require('../src/lib/banks.js');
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

function makeEl(id) {
  return {
    id, children: [], textContent: '', innerHTML: '', dataset: {}, onclick: null,
    append(...kids) { this.children.push(...kids); },
    appendChild(kid) { this.children.push(kid); return kid; },
    replaceChildren() { this.children = []; this.textContent = ''; },
  };
}

function runReport(rmAns) {
  const els = {};
  const visibility = {};
  const calls = { rpRender: 0 };
  const sandbox = {
    window: {},
    selectedGrade: 'ו',
    rmAns,
    rmPlan: null, rpStep: 0, rpItem: 0,
    RM_ORDER: banks.RM_ORDER,
    rmHe: (k) => banks.skillHe(k),
    levelHe: (n) => banks.levelHe(n),
    poolForSkill: (k) => [{ id: 'pool-' + k, skill: k, level: 1 }],
    endTeacherSession: () => {},
    show: (id, v) => { visibility[id] = v; },
    $: (id) => (els[id] = els[id] || makeEl(id)),
    document: {
      createTextNode: (t) => ({ text: t }),
      createElement: (tag) => makeEl(tag),
    },
    rpRender: () => { calls.rpRender += 1; },
    console,
  };
  vm.createContext(sandbox);
  vm.runInContext(extractFn('rmDiagnose') + '\n' + extractFn('rmReport') + '\nrmReport();', sandbox);
  return { sandbox, els, visibility, calls };
}

// A mixed run: fractions and percent wrong, place value split, the rest right.
const MIXED = [
  { skill: 'percent', correct: false }, { skill: 'percent', correct: true },
  { skill: 'fractions', correct: false }, { skill: 'fractions', correct: false },
  { skill: 'place_value', correct: false }, { skill: 'place_value', correct: true },
  { skill: 'decimals', correct: true }, { skill: 'decimals', correct: true },
];

test('a mixed diagnosis ends with an honest completion summary: correct of total, and the next step', () => {
  const { els } = runReport(MIXED);
  const text = (els.rmEndSummary && els.rmEndSummary.textContent) || '';
  assert.match(text, /סיימתם את האבחון/);
  assert.match(text, /4 מתוך 8 תשובות נכונות/);
  assert.match(text, /הצעד הבא/);
});

test('an all-correct diagnosis ends with the same summary shape', () => {
  const all = MIXED.map((a) => ({ ...a, correct: true }));
  const { els } = runReport(all);
  const text = (els.rmEndSummary && els.rmEndSummary.textContent) || '';
  assert.match(text, /8 מתוך 8 תשובות נכונות/);
  assert.match(text, /הצעד הבא/);
});

test('the path lists the weak skills in the teaching order of RM_ORDER — the order the plan itself is built in', () => {
  const { sandbox, els, visibility } = runReport(MIXED);
  assert.equal(visibility.rmPath, true, 'path section shown when there are gaps');
  const rows = (els.rmPathList && els.rmPathList.children) || [];
  const rowSkills = rows.map((r) => r.dataset.skill);
  assert.deepEqual(rowSkills, ['place_value', 'fractions', 'percent'], 'weak skills only, weakest-teaching-order first');
  assert.deepEqual(rowSkills, Array.from(sandbox.rmPlan, (p) => p.skill), 'the path is the plan, in the plan\u2019s own order');
  const byOrder = [...rowSkills].sort((a, b) => banks.RM_ORDER[a] - banks.RM_ORDER[b]);
  assert.deepEqual(rowSkills, byOrder, 'order matches RM_ORDER, the source of the recommendation');
  rows.forEach((r, i) => {
    assert.match(r.children[0].textContent, new RegExp(banks.skillHe(rowSkills[i])), 'row names the skill in parent language');
  });
});

test('each path row starts practice at its own skill, at the plan level', () => {
  const { sandbox, els, visibility, calls } = runReport(MIXED);
  const rows = els.rmPathList.children;
  const second = rows[1].children.find((c) => c.onclick);
  assert.ok(second, 'row carries a start button');
  second.onclick();
  assert.equal(sandbox.rpStep, 1, 'practice starts at the second path step');
  assert.equal(sandbox.rmPlan[sandbox.rpStep].skill, 'fractions');
  assert.equal(sandbox.rmPlan[sandbox.rpStep].level, 1, 'at the recommended level');
  assert.equal(calls.rpRender, 1, 'the practice screen renders');
  assert.equal(visibility.rmPlan, true);
  assert.equal(visibility.rmReport, false);
});

test('no gaps — no path, and the practice button stays hidden', () => {
  const all = MIXED.map((a) => ({ ...a, correct: true }));
  const { els, visibility } = runReport(all);
  assert.notEqual(visibility.rmPath, true, 'path section not shown');
  assert.equal(((els.rmPathList && els.rmPathList.children) || []).length, 0, 'no path rows');
  assert.equal(visibility.rmPractice, false, 'personal practice stays hidden when nothing was missed');
});
