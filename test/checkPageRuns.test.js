// check.html loads unitCheck.js and prepost.js together, and both used to
// publish the same global names: the later file won, every unit of the first
// check had 0 questions and pressing its buttons threw. Run the page's scripts
// in order, as the browser does, and ask for the questions the page asks for.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'check.html'), 'utf8');

function loadLibs() {
  const ctx = vm.createContext({ console });
  for (const m of page.matchAll(/<script src="(src\/lib\/(?:unitCheck|bar44|prepost)\.js)[^"]*"/g)) {
    const file = path.join(root, m[1]);
    vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: pathToFileURL(file).href });
  }
  return ctx;
}

test('every unit of the first check has questions before and after', () => {
  const ctx = loadLibs();
  const units = ctx.listUnits();
  assert.ok(units.length >= 7);
  for (const u of units) {
    for (const form of ['pre', 'post']) {
      const items = ctx.MMUnitCheck.formItems(u.id, form);
      assert.ok(items.length > 0, `${u.id} ${form}`);
      assert.deepEqual({ ...ctx.MMUnitCheck.parseCheckKind(ctx.MMUnitCheck.checkKind(u.id, form)) }, { form, unitId: u.id });
    }
  }
});

test('the second check on the same page still gets its own questions', () => {
  const ctx = loadLibs();
  for (const id of ctx.unitIds()) assert.ok(ctx.itemsForPhase(id, 'pre').length > 0, id);
});

test('the page reads the first check through its own name, not the shared globals', () => {
  assert.match(page, /window\.MMUnitCheck\.formItems\(unitId, form\)/);
  assert.match(page, /window\.MMUnitCheck\.checkKind\(unitId, form\)/);
});

// On index.html banks.js replaces teacherStore's allItems, so counting the
// child's answers with it counted the whole question bank and the "no record
// yet" note never showed.
test('the teacher report asks the student record itself whether anything was practised', () => {
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const body = index.slice(index.indexOf('function renderTeacherReport()'));
  const guard = body.slice(0, body.indexOf('buildReport('));
  assert.match(guard, /student\.sessions/);
  assert.doesNotMatch(guard, /allItems\(/);
});
