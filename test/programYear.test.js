// Which exercises are this school year's material (src/lib/curriculum/programYear.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const banks = require('../src/lib/banks');
const old = require('../src/lib/curriculum/oldProgram');
const Y = require('../src/lib/curriculum/programYear');

const all = banks.allItems();
const by = (id) => all.find((it) => it.id === id);
const status = (id) => Y.yearOf(by(id)).status;

test('every exercise gets one status, and none is hidden or removed', () => {
  const c = Y.countsFor(all);
  assert.equal(Object.values(c).reduce((a, b) => a + b, 0), all.length);
  all.forEach((it) => assert.ok(Y.HE[Y.yearOf(it).status], it.id));
  assert.equal(Y.yearOf(null), null);
});

test('ד׳–ו׳ are checked against 2006, א׳–ג׳ against the new programme', () => {
  all.forEach((it) => assert.equal(Y.yearOf(it).programme, old.GRADES.includes(it.grade) ? '2006' : '2023'));
  assert.equal(Y.countsFor(banks.itemsForGrade('ג')).now, banks.itemsForGrade('ג').length);
});

test('what the 2006 documents do not have is marked «לפי התוכנית החדשה»', () => {
  const marked = all.filter((it) => Y.yearOf(it).status === 'newOnly');
  assert.ok(marked.every((it) => old.GRADES.includes(it.grade)));
  all.filter((it) => it.widget === 'pie').forEach((it) => assert.equal(Y.yearOf(it).status, 'newOnly', it.id));
  ['ו-geometry-1147', 'ו-geometry-1152', 'ו-geometry-599', 'ה-data-1047', 'ו-data-1193'].forEach((id) => assert.equal(status(id), 'newOnly', id));
  assert.equal(marked.length, 25);
});

test('Roman numerals are review in grade ו: the 2006 grade ה document teaches them', () => {
  const roman = all.filter((it) => /בשיטה הרומית/.test(it.prompt));
  assert.equal(roman.length, 6);
  roman.forEach((it) => { assert.equal(status(it.id), 'earlier', it.id); assert.match(Y.yearOf(it).where, /^ה׳: /); });
});

test('review and preview follow the 2006 grade that oldProgram.js quotes', () => {
  assert.equal(status('ה-division-976'), 'earlier');
  assert.equal(status('ו-data-1179'), 'earlier');
  assert.equal(status('ד-geometry-384'), 'earlier');
  assert.equal(status('ה-geometry-1033'), 'later');
  assert.equal(status('ה-data-1042'), 'later');
  assert.equal(status('ה-data-1041'), 'now');
  all.forEach((it) => { const y = Y.yearOf(it); if (y.status === 'earlier' || y.status === 'later') assert.match(y.where, /^[א-ו]׳: /, it.id); });
});

test('grades א׳–ב׳: what belongs to another grade is marked', () => {
  ['א-geometry-305', 'א-geometry-308', 'ב-measurement-737', 'ב-geometry-315'].forEach((id) => assert.equal(status(id), 'other', id));
  assert.equal(status('ב-geometry-316'), 'now');
});

test('the line for a topic says how many, and is empty when all is this year’s', () => {
  assert.equal(Y.lineFor([by('ג-geometry-374')]), '');
  assert.match(Y.lineFor([by('ד-data-942')]), /^בשנת תשפ״ז: לפי התוכנית החדשה$/);
  assert.match(Y.lineFor([by('ד-data-942'), by('ד-data-936')]), /1 מתוך 2 תרגילים/);
});

test('the line for a topic counts only the exercises that got a status', () => {
  const graded = by('ד-data-942');
  assert.equal(Y.lineFor([graded, { prompt: 'בלי כיתה' }]), Y.lineFor([graded]));
  assert.equal(Y.lineFor([{ prompt: 'בלי כיתה' }]), '');
});

test('program.html shows the line and sw.js caches the file', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.match(read('program.html'), /curriculum\/programYear\.js/);
  assert.match(read('program.html'), /MM_PROGRAM_YEAR\.lineFor/);
  assert.match(read('sw.js'), /curriculum\/programYear\.js/);
});

test('in the browser, as a plain script, it gives the same statuses', () => {
  const vm = require('node:vm');
  const file = path.join(__dirname, '..', 'src/lib/curriculum/programYear.js');
  const root = vm.createContext({});
  vm.runInContext(fs.readFileSync(file, 'utf8'), root, { filename: file });
  all.forEach((it) => assert.equal(root.MM_PROGRAM_YEAR.yearOf(it).status, Y.yearOf(it).status, it.id));
});
