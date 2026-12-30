// The exercises no family covers: what is heard equals the question's numbers
// (src/lib/music/lastSounds.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const banks = require('../src/lib/banks');
const L = require('../src/lib/music/lastSounds');
const P = require('../src/lib/music/pictureBeats');

const all = banks.allItems();
const by = (id) => all.find((it) => it.id === id);
const spec = (id) => P.specForItem(by(id));
const sum = (id, group) => spec(id).events.filter((e) => group === undefined || e.group === group).reduce((n, e) => n + e.worth, 0);
const num = (id) => Number(by(id).answer);

test('every line belongs to a real exercise and plays 2 to 80 sounds', () => {
  assert.equal(L.IDS.length, 30);
  L.IDS.forEach((id) => {
    const s = spec(id);
    assert.equal(s && s.kind, 'last', id);
    assert.ok(s.events.length >= 2 && s.events.length <= 80, id + ' ' + s.events.length);
    s.events.forEach((e) => assert.ok(e.at >= 0 && e.dur > 0 && e.hz > 0, id));
    assert.ok(s.note.split(/\s+/).length <= 20, id + ': ' + s.note);
  });
});

test('a reworded question or a check without music falls silent', () => {
  const it = by('ד-measurement-429');
  assert.equal(L.soundFor(Object.assign({}, it, { prompt: 'שאלה אחרת' })), null);
  assert.equal(L.soundFor(Object.assign({}, it, { noMusic: true })), null);
  assert.equal(L.soundFor(null), null);
});

test('sounds that are counted or added give the answer', () => {
  assert.equal(sum('ד-measurement-429'), num('ד-measurement-429'));
  assert.equal(sum('ד-geometry-923'), num('ד-geometry-923'));
  assert.equal(sum('ה-fractions-1000', 'r') - sum('ה-fractions-1000', 'a'), num('ה-fractions-1000'));
  assert.equal(sum('ו-percent-1136', 'in'), num('ו-percent-1136'));
  assert.equal(100 * sum('ו-percent-1137', 'in') / 3000, num('ו-percent-1137'));
  assert.equal(sum('ו-geometry-1165', 'par') + sum('ו-geometry-1165', 'tri'), num('ו-geometry-1165'));
  assert.equal(sum('ו-geometry-1166', 'rect') - sum('ו-geometry-1166', 'tri'), num('ו-geometry-1166'));
  assert.equal(sum('ו-measurement-1171', 'cube') / 8, num('ו-measurement-1171'));
  assert.equal(sum('ו-fractions-1099', 'part') / 10, num('ו-fractions-1099'));
  assert.equal(sum('ו-place_value-1071', 'digit'), num('ו-place_value-1071'));
  assert.equal(sum('ד-measurement-1343', 'ml') / 10, num('ד-measurement-1343'));
  assert.equal(sum('ו-percent-1141'), 40);
});

test('division: the chunks and the left-overs make the whole number', () => {
  assert.equal(sum('ה-division-968'), 2000);
  assert.equal(Math.floor((sum('ה-division-968', 'tray') + sum('ה-division-968', 'left')) / 30), num('ה-division-968'));
  assert.equal(sum('ה-division-969'), 1000);
  assert.equal(sum('ה-division-969', 'rest') % 7, num('ה-division-969'));
  const bells = (id) => spec(id).events.filter((e) => e.group === 'full').length;
  assert.equal(bells('ו-measurement-1172'), 6 + 4);
  assert.equal(bells('ה-division-1330'), 3 + 2 + 1 + 3);
});

test('column addition: each column plays its own two digits', () => {
  [['ד-addition-873', 486750, 513250], ['ה-addition-956', 356478, 287615]].forEach(([id, a, b]) => {
    let total = 0;
    for (let i = 0; i < 6; i++) total += sum(id, i) * Math.pow(10, i);
    assert.equal(total, a + b);
    assert.equal(total, num(id));
  });
  assert.equal(sum('ה-place_value-951', 1), 7);
});

test('comparisons: the lengths that are heard agree with the answer', () => {
  const len = (id, group) => { const e = spec(id).events.filter((x) => x.group === group); return e.reduce((n, x) => n + x.dur, 0) / e.length; };
  assert.ok(len('ה-division-974', 'by3') > len('ה-division-974', 'by5')); // 150 : 250 is 3 : 5
  assert.ok(sum('ה-multiplication-1234', 'exact') > sum('ה-multiplication-1234', 'round'));
  assert.equal(sum('ה-multiplication-1234', 'exact'), 3980 * 21);
  assert.equal(sum('ג-geometry-1366', 0), sum('ג-geometry-1366', 1));
  assert.equal(sum('ג-geometry-1366', 0), 30);
  const tones = (g) => spec('ג-data-1365').events.filter((e) => e.group === g).map((e) => e.hz);
  assert.deepEqual(tones(0).slice().sort(), tones(1).slice().sort());
  assert.notDeepEqual(tones(0), tones(1));
});

test('index.html loads it before pictureBeats, and sw.js caches it', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const html = read('index.html');
  assert.ok(html.indexOf('music/lastSounds.js') > 0 && html.indexOf('music/lastSounds.js') < html.indexOf('music/pictureBeats.js'));
  assert.match(read('sw.js'), /\.\/src\/lib\/music\/lastSounds\.js/);
});

test('in the browser, as plain scripts, pictureBeats finds the modules it borrows from', () => {
  const vm = require('node:vm');
  const root = vm.createContext({ console });
  const run = (f) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src/lib/music', f + '.js'), 'utf8'), root, { filename: path.join(__dirname, '..', 'src/lib/music', f + '.js') });
  // none of the others loaded yet: an exercise that borrows is silent, not broken
  run('pictureBeats');
  assert.equal(root.MM_PICTURE_BEATS.specForItem(by('ב-addition-277')), null);
  ['jumpLine', 'lastSounds'].forEach(run);
  assert.equal(root.MM_PICTURE_BEATS.specForItem(by('ב-addition-277')).via, 'MM_JUMP_LINE');
  assert.equal(root.MM_PICTURE_BEATS.specForItem(by('ד-measurement-429')).kind, 'last');
});
