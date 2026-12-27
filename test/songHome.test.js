// The song home (src/components/SongHome.js): what opens, which questions it
// asks, and that every part of the practice page stays reachable from it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const { opensHome } = require('../src/components/songHomeBoot.js');
const home = require('../src/components/SongHome.js');
const { ART, INSTR } = require('../src/components/songHomeArt.js');
const { itemsForGrade, skillHe } = require('../src/lib/banks.js');
const { gateItemsOrAll } = require('../src/lib/mastery.js');
const GRADES = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];

test('the bare address opens the song home; every link into a screen skips it', () => {
  for (const search of ['', '?utm_source=whatsapp', '?ref=x&v=3']) assert.ok(opensHome({ search, hash: '' }), search);
  assert.ok(opensHome({ search: '', hash: '#' }));
  for (const [search, hash] of [['?topic=mm-cur-20', ''], ['?topic=mm-cur-56&screen=1', ''], ['?topic=x&skill=y&utm_source=z', ''], ['', '#tab-teacherReport'], ['', '#import=abc'], ['', '#sync=abc'], ['', '#main']]) {
    assert.equal(opensHome({ search, hash }), false, search + hash);
  }
  assert.equal(opensHome(null), false);
});

test('every grade has instruments, and each one can fill a round from the shipped bank', () => {
  for (const grade of GRADES) {
    const items = itemsForGrade(grade);
    const skills = home.skillsOf(items);
    assert.ok(skills.length >= 4, `${grade}: ${skills.length} skills`);
    for (const skill of skills) {
      assert.ok(ART[(INSTR[skill] || [])[0]], `${skill} has a drawing`);
      assert.notEqual(skillHe(skill), skill, `${skill} has a Hebrew name`);
      const pool = items.filter((it) => it.skill === skill && home.fits(it));
      const round = home.pickRound(pool);
      assert.equal(round.length, home.ROUND);
      assert.ok(round.every((it) => pool.includes(it)));
      if (pool.length >= home.ROUND) assert.equal(new Set(round).size, home.ROUND, `${grade} ${skill}: no repeats`);
      for (let i = 1; i < round.length && pool.length >= home.ROUND; i++) assert.ok((round[i].level || 1) >= (round[i - 1].level || 1), 'easy first');
    }
  }
});

test('only questions the digit keypad can answer are asked', () => {
  const base = { prompt: '2 + 3 = ?', answer: 5 };
  assert.ok(home.fits(base));
  for (const extra of [{ widget: 'bar44' }, { answer: '1/2' }, { answer: -3 }, { answer: 2.5 }, { answer: 1e6 }, { tolerance: 1 }, { noMusic: true }, { kind: 'pattern_completion' }, { kind: 'worked_example' }, { prompt: 'כמה? ⭐⭐' }]) {
    assert.equal(home.fits({ ...base, ...extra }), false, JSON.stringify(extra));
  }
  assert.equal(home.fits(null), false);
});

test('tables 3, 6, 7, 8, 9 stay behind the 2/4/5/10 gate here too', () => {
  const pool = itemsForGrade('ב').filter((it) => it.skill === 'multiplication' && home.fits(it));
  const blocked = (list) => list.filter((it) => [3, 6, 7, 8, 9].includes(it.table));
  assert.deepEqual(blocked(home.pickRound(gateItemsOrAll(pool, [], pool))), []);
  assert.match(read('src/components/SongHome.js'), /gateItemsOrAll\(all, hist, all\)/);
});

test('every place on the options screen exists in the practice page, and every page exists', () => {
  const html = read('index.html');
  const places = home.PLACES.flatMap((g) => g.items);
  const ids = new Set([...html.matchAll(/\bid="([\w-]+)"/g)].map((m) => m[1]));
  for (const p of places) {
    assert.ok(ids.has(`tab-${p.tab}`), p.name);
    for (const id of [p.at, p.press].filter(Boolean)) assert.ok(ids.has(id), `${p.name} -> #${id}`);
    assert.ok(ART[p.art], p.name);
  }
  // No tab of the practice page is left without a way in.
  const tabs = [...html.matchAll(/data-tab="(\w+)"/g)].map((m) => m[1]);
  for (const tab of tabs) assert.ok(places.some((p) => p.tab === tab), `no way in to ${tab}`);
  for (const [href] of home.PAGES) assert.ok(fs.existsSync(path.join(root, href)), href);
});

test('the settings are the ones access.js keeps', () => {
  const { loadAccess } = require('../src/lib/access.js');
  const keys = Object.keys(loadAccess({ getItem: () => null, setItem() {} }));
  assert.deepEqual(home.SETTINGS.map(([k]) => k).sort(), keys.sort());
});

test('prompts are escaped, sums read left to right, and counted drums are drawn', () => {
  const svg = (k) => `<svg>${k}</svg>`;
  assert.deepEqual(home.promptHtml('7 + 5 = ?', svg), { sum: true, html: '7 + 5 =' });
  assert.equal(home.promptHtml('300 + 6 = ? (כתבו בלי פסיק)', svg).html, '300 + 6 =');
  assert.ok(!home.promptHtml('<img src=x> כמה?', svg).html.includes('<img'));
  assert.equal((home.promptHtml('סִפרו: 🥁🥁🥁 — כמה יש?', svg).html.match(/<svg>drum/g) || []).length, 3);
});

test('a broken saved value starts clean instead of throwing', () => {
  for (const raw of [null, 'x', [], { got: 3, last: [], hist: null }]) assert.deepEqual(home.cleanStore(raw), { got: {}, last: {}, hist: {} });
});

test('the song home works offline: nothing external, every file precached', () => {
  const sw = read('sw.js');
  const files = ['songHomeBoot.js', 'songHomeArt.js', 'SongHome.js', 'songHome.css', 'songHomePage.css'].map((f) => `src/components/${f}`);
  for (const file of files) {
    assert.ok(sw.includes(`'./${file}'`), file);
    assert.doesNotMatch(read(file), /https?:\/\/|@import/, file);
  }
  const fonts = [...read('src/theme.css').matchAll(/url\("(fonts\/[^"]+)"\)/g)].map((m) => `src/${m[1]}`);
  assert.equal(fonts.length, 6);
  for (const font of fonts) {
    assert.ok(fs.existsSync(path.join(root, font)), font);
    assert.ok(sw.includes(`'./${font}'`), font);
  }
  assert.match(read('src/fonts/OFL.txt'), /SIL OPEN FONT LICENSE/i);
});

test('the boot script runs in <head>, before anything of the practice page can paint', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('songHomeBoot.js') < html.indexOf('</head>'));
  assert.ok(html.indexOf('SongHome.js') > html.lastIndexOf('teacherStore.js'));
});
