// The switch that keeps the exercises a class does not learn this year out of
// daily practice (src/lib/curriculum/notThisYear.js). It ships OFF
// (test/allInPractice.test.js); this file turns it on, before the bank loads,
// and checks that it would hide exactly the list.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const N = require('../src/lib/curriculum/notThisYear');
N.HIDE = true;
const B = require('../src/lib/banks');
const W = require('../src/lib/worksheets');
const FJ = require('../src/components/FamilyJam');
const PL = require('../src/components/PlayLoopScreen');

const all = B.allItems();
const hidden = (list) => list.filter((it) => N.isHidden(it)).map((it) => it.id);

test('35 exercises, each a real one, and none is gone from the bank', () => {
  assert.equal(N.ids().length, 35);
  assert.equal(new Set(N.ids()).size, 35);
  N.ids().forEach((id) => assert.ok(all.some((it) => it.id === id), id));
  assert.equal(all.length, 1476); // 1419 + the 14 diagnosis top-up items + the 12 patterns-depth items + the 31 skill-floor items
  assert.equal(hidden(B.GRADES.flatMap((g) => B.itemsForGrade(g))).length, 35);
  assert.equal(N.whyOf('ה-decimals-1005'), 'later');
  assert.equal(N.whyOf('ד-data-945'), 'middle');
  // audited back into practice on 30.12.2026: core for their grade
  assert.equal(N.whyOf('ו-place_value-1073'), null);
  assert.equal(N.whyOf('א-word_problems-249'), null);
  assert.equal(N.whyOf('א-counting-0'), null);
  assert.equal(N.isHidden(null), false);
  // ids are positions: these questions show that the list still points at the right ones
  const ask = { 'ה-decimals-1005': /2\.5/, 'א-geometry-307': /60 מעלות/, 'ד-data-945': /דיאגרמת העוגה/, 'ה-data-1331': /שכיחים/, 'ו-geometry-1147': /90/ };
  Object.keys(ask).forEach((id) => assert.match(all.find((it) => it.id === id).prompt, ask[id]));
});

test('no list that practice draws from brings them up', () => {
  B.GRADES.forEach((g) => {
    const lists = {
      grade: B.practiceForGrade(g), class: B.classItems(g), diagnostic: B.diagnosticItems(g),
      practice: B.practiceItems(null, g), data: B.dataAndTimeItems(g), gaps: B.gapItems(g), targeted: B.gapTargetedItems({ grade: g }),
      game: PL.itemsFor ? PL.itemsFor(g) : [],
    };
    B.skillsForGrade(g).forEach((s) => { lists['rows ' + s] = B.rowsOf(s, g); [1, 2, 3].forEach((l) => { lists[s + l] = B.itemsAtLevel(s, l, g); }); });
    Object.keys(lists).forEach((k) => assert.deepEqual(hidden(lists[k]), [], g + ' ' + k));
    assert.equal(B.practiceForGrade(g).length, B.itemsForGrade(g).length - N.ids().filter((id) => id[0] === g).length);
  });
  assert.deepEqual(hidden(B.practiceItems()), []);
  assert.deepEqual(hidden(B.regroupItems()), []);
  // The two pools index.html borrows into practice rows draw from the bank too.
  assert.deepEqual(hidden(B.coreFactItems()), []);
  assert.deepEqual(hidden(B.coreFactItems('multiplication')), []);
  assert.deepEqual(hidden(B.coreFactItems('division')), []);
  B.GRADES.forEach((g) => assert.deepEqual(hidden(B.distributiveItems(g)), [], 'distributive ' + g));
});

test('a past mistake on a hidden exercise does not bring it back', () => {
  const it = all.find((x) => x.id === 'ו-data-1190');
  assert.deepEqual(hidden(B.gapTargetedItems({ grade: 'ו', errors: [{ id: it.id, prompt: it.prompt, skill: 'data', count: 3 }] })), []);
});

test('worksheets and the family game leave them out', () => {
  const prompts = new Set(all.filter((it) => N.isHidden(it)).map((it) => it.prompt));
  B.GRADES.forEach((g) => ['grade', 'practice', 'diag'].forEach((pack) => [1, 2, 3].forEach((seed) => {
    const text = JSON.stringify(W.buildWorksheet({ pack, grade: g, count: 40, seed }));
    prompts.forEach((p) => assert.ok(!text.includes(JSON.stringify(p).slice(1, -1)), g + ' ' + pack + ' ' + p));
  })));
  ['geometry', 'data', null].forEach((t) => assert.deepEqual(hidden(FJ.pickFamilyJamItems(t, 200, B)), []));
});

test('every skill of every grade still has practice at each level it had', () => {
  B.GRADES.forEach((g) => B.skillsForGrade(g).forEach((s) => [1, 2, 3].forEach((l) => {
    if (B.rowsOf(s, g, true).some((it) => it.level === l)) assert.ok(B.itemsAtLevel(s, l, g).length >= 2, g + ' ' + s + ' ' + l);
  })));
});

test('coverage still counts the whole bank', () => {
  assert.equal(B.coverageByGrade()['ו'].geometry.total, 37);
  assert.equal(B.rowsOf('geometry', 'ו').length, 34);
});

test('the programme-year marks and the hide list differ on purpose since the 30.12 audit', () => {
  let Y = null;
  try { Y = require('../src/lib/curriculum/programYear'); } catch (e) { return; }
  // nothing the marker calls this year's material, or plain review, is hidden
  all.filter((it) => N.isHidden(it)).forEach((it) => assert.ok(['later', 'newOnly', 'other'].includes(Y.yearOf(it).status), it.id));
  // the audit of 30.12.2026 (report.md) brought exactly 22 marked exercises
  // back into practice; any other drift between the layers fails here.
  // (Four Roman-numeral exercises were re-marked from newOnly to earlier in
  // #1184, so they no longer count as a gap between the layers.)
  const backIn = all.filter((it) => ['later', 'newOnly', 'other'].includes(Y.yearOf(it).status) && !N.isHidden(it)).map((it) => it.id);
  assert.equal(backIn.length, 22);
  ['א-word_problems-249', 'ו-geometry-610', 'ו-geometry-599'].forEach((id) => assert.ok(backIn.includes(id), id));
});

test('index.html loads the list before the bank and draws practice without them; sw.js caches it', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const html = read('index.html');
  assert.ok(html.indexOf('curriculum/notThisYear.js') > 0 && html.indexOf('curriculum/notThisYear.js') < html.indexOf('src/lib/banks.js"'));
  assert.match(html, /base=practiceForGrade\(selectedGrade\)/);
  assert.match(html, /pack==='grade'\) pool=practiceForGrade\(selectedGrade\)/);
  assert.match(html, /itemsForTopic\(id,extra\.concat\(itemsForGrade\(row\.grade\)\)\)/, 'a topic opened on purpose shows all of it');
  assert.match(read('sw.js'), /curriculum\/notThisYear\.js/);
});

test('in the browser, as plain scripts, the bank finds the list', () => {
  const vm = require('node:vm');
  const root = vm.createContext({ console });
  const run = (f) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), root, { filename: path.join(__dirname, '..', f) });
  ['notThisYear', 'grade6', 'grade1', 'grade4', 'grade5', 'grade3', 'grade2'].forEach((f) => run('src/lib/curriculum/' + f + '.js'));
  root.MM_NOT_THIS_YEAR.HIDE = true;
  run('src/lib/exercises/explorerBank.js');
  run('src/lib/banks.js');
  assert.equal(root.MM_NOT_THIS_YEAR.ids().length, 35);
  assert.equal(root.itemsForGrade('ו').length - root.practiceForGrade('ו').length, 8);
});
