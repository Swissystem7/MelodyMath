// The teacher demo path, end to end: boot the real page scripts, sign in
// with the demo-teacher account through the real submit handler, and land
// on a rendered teacher home — including the assignments card. Until this
// test existed, nothing ran that path: a wrapper left outside the app.js
// IIFE called a renderer that lives inside it, the sign-in threw
// `teacherAssignmentsRenderer is not defined`, and the teacher saw a
// blank screen (found live, 31.12.2026).
//
// The second test locks the grade-range labels to the coverage map, so
// the text cannot stay behind the pilot again ("כיתות א׳–ג׳" survived two
// grade expansions because nothing compared the words to GRADES).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.join(__dirname, '../pilot');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const srcs = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
const seed = require('../pilot/seed/demo-accounts.js');
const Cov = require('../pilot/js/coverage.js');

function openPage() {
  const noop = () => {};
  const el = (extra) => ({
    setAttribute: noop,
    getAttribute: () => null,
    addEventListener: noop,
    querySelector: () => null,
    ...extra,
  });
  const listeners = { click: [], submit: [] };
  const attrs = {};
  const root = el({
    innerHTML: '',
    firstChild: null,
    className: '',
    insertAdjacentHTML(_where, markup) { this.innerHTML = markup; },
    setAttribute: (k, v) => { attrs[k] = v; },
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    addEventListener: (type, fn) => { if (listeners[type]) listeners[type].push(fn); },
  });
  const saved = new Map();
  const page = {
    document: el({ documentElement: el(), getElementById: (id) => (id === 'mm-app' ? root : null) }),
    localStorage: {
      getItem: (k) => (saved.has(k) ? saved.get(k) : null),
      setItem: (k, v) => { saved.set(k, String(v)); },
      removeItem: (k) => { saved.delete(k); },
    },
    navigator: {},
    scrollTo: noop,
    scrollBy: noop,
    console: { log: noop, warn: noop, error: noop },
    setTimeout: () => 0,
    clearTimeout: noop,
  };
  page.window = page;
  vm.createContext(page);
  for (const src of srcs) {
    vm.runInContext(fs.readFileSync(path.join(dir, src), 'utf8'), page, { filename: src });
  }
  const submit = (form) => {
    for (const fn of listeners.submit) fn({ target: form, preventDefault: noop });
  };
  return { page, root, submit };
}

test('signing in as the demo teacher renders the teacher home, assignments card included', () => {
  const { root, submit } = openPage();
  const teacher = seed.accounts.filter((a) => a.username === 'demo-teacher')[0];
  assert.ok(teacher, 'the demo seed carries the teacher account');
  const form = {
    getAttribute: (name) => (name === 'data-testid' ? 'login-form' : null),
    username: { value: teacher.username },
    password: { value: teacher.password },
  };
  submit(form);
  assert.equal(root.getAttribute('data-view'), 'teacher', 'the teacher view is shown after sign-in');
  assert.match(root.innerHTML, /משימות שהוקצו/, 'the assignments card renders');
  assert.match(root.innerHTML, /data-testid="no-assignments"|data-testid="assignments-table"/,
    'teacherAssignments() produced its empty state or its table — it did not throw');
  assert.match(root.innerHTML, /data-testid="coverage-map"/, 'the coverage map renders under it');
});

test('the page the teacher opens carries the whole coverage map, grade ו׳ included', () => {
  // In the browser, grade-6 rows reach curriculum.js only through the
  // MM_GRADE6 global, which pilot/index.html must load first (the main
  // page does). Node-side tests cannot see a missing script tag — this
  // one runs the page's own script list, so it can.
  const { page } = openPage();
  const m = page.MMPilotCoverage.map();
  assert.equal(m.total, 62, 'all 62 official rows are in the page map');
  assert.equal(m.covered, 62, 'and every one is practised');
  assert.ok(m.rows.some((r) => r.grade === 'ו'), 'grade ו׳ rows are present in the page');
});

test('the grade-range labels match the coverage map grades', () => {
  const m = Cov.map();
  const range = m.rows[0].grade + '׳–' + m.rows[m.rows.length - 1].grade + '׳';
  const app = fs.readFileSync(path.join(dir, 'js/app.js'), 'utf8');
  assert.ok(app.includes('הדגמת פיילוט · כיתות ' + range), 'the login hero names the real range ' + range);
  assert.ok(app.includes('מפת כיסוי: כל נושאי כיתות ' + range), 'the coverage card names the real range');
  assert.ok(!app.includes('כיתות א׳–ג׳'), 'no stale א׳–ג׳ range left in app.js');
  assert.ok(!app.includes("|| 'א׳–ג׳'"), 'the topbar fallback is not the stale range');
  const md = fs.readFileSync(path.join(__dirname, '../docs/MM-610/exercises.md'), 'utf8');
  const line = md.split('\n').filter((l) => l.includes('**כיסוי:**'))[0] || '';
  assert.ok(line.includes(m.covered + ' מתוך ' + m.total + ' נושאי כיתות ' + range),
    'the generated exercises.md coverage line matches the map: ' + line);
});
