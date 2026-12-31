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
const { isCorrect } = require('../src/lib/adaptive.js');
const GRADES = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];

test('the bare address opens the song home; every link into a screen skips it', () => {
  for (const search of ['', '?utm_source=whatsapp', '?ref=x&v=3']) assert.ok(opensHome({ search, hash: '' }), search);
  assert.ok(opensHome({ search: '', hash: '#' }));
  for (const [search, hash] of [['?topic=mm-cur-20', ''], ['?topic=mm-cur-56&screen=1', ''], ['?topic=x&skill=y&utm_source=z', ''], ['', '#tab-teacherReport'], ['', '#import=abc'], ['', '#sync=abc'], ['', '#main']]) {
    assert.equal(opensHome({ search, hash }), false, search + hash);
  }
  assert.equal(opensHome(null), false);
});

test('every grade has an instrument for every skill of the bank, and each one fills a round', () => {
  for (const grade of GRADES) {
    const items = itemsForGrade(grade);
    const skills = home.skillsOf(items);
    assert.deepEqual([...skills].sort(), [...new Set(items.map((it) => it.skill))].sort(), `${grade}: no skill is left without an instrument`);
    for (const skill of skills) {
      assert.ok(ART[(INSTR[skill] || [])[0]], `${skill} has a drawing`);
      assert.notEqual(skillHe(skill), skill, `${skill} has a Hebrew name`);
      const pool = items.filter((it) => it.skill === skill);
      const round = home.pickRound(pool);
      assert.equal(round.length, home.ROUND);
      assert.ok(round.every((it) => pool.includes(it)));
      if (pool.length >= home.ROUND) assert.equal(new Set(round).size, home.ROUND, `${grade} ${skill}: no repeats`);
      for (let i = 1; i < round.length && pool.length >= home.ROUND; i++) assert.ok((round[i].level || 1) >= (round[i - 1].level || 1), 'easy first');
    }
  }
});

test('every exercise of the bank can be answered here, exactly as the bank wrote the answer', () => {
  const ways = { keys: 0, options: 0, text: 0 };
  for (const it of GRADES.flatMap((g) => itemsForGrade(g))) {
    const way = home.wayToAnswer(it);
    ways[way.by]++;
    if (way.by === 'options') {
      assert.ok(way.options.length >= 2 && new Set(way.options).size === way.options.length, it.id);
      assert.equal(way.options.filter((o) => isCorrect(o, it.answer)).length, 1, `${it.id}: one right option in ${way.options}`);
    }
    if (way.by === 'keys') {
      // What the keys can spell: digits, and the marks that are on the screen.
      const left = way.marks.reduce((s, m) => s.split(m).join(''), String(it.answer)).replace(/[\d\s]/g, '');
      assert.equal(left, '', `${it.id}: ${it.answer}`);
      assert.ok(String(it.answer).length <= 12, it.id);
    }
  }
  assert.ok(ways.keys > 1000 && ways.options > 50, JSON.stringify(ways));
  assert.ok(ways.text < 30, 'a child types a word only when the question asks for a name');
});

test('the options are the ones in the question', () => {
  const of = (prompt, answer, extra) => home.optionsOf({ prompt, answer, ...extra });
  assert.deepEqual(of('זווית של 30 מעלות — חדה, ישרה, קהה או שטוחה?', 'חדה'), ['חדה', 'ישרה', 'קהה', 'שטוחה']);
  assert.deepEqual(of('האם זו זווית ישרה? (כן/לא)', 'לא'), ['כן', 'לא']);
  assert.deepEqual(of('6 זוגי או אי־זוגי?', 'זוגי'), ['זוגי', 'אי־זוגי']);
  assert.deepEqual(of('איזה צליל?', 'מי', { choices: ['דו', 'מי'] }), ['דו', 'מי']);
  assert.equal(of('איך קוראים לה?', 'משושה'), null);
  assert.equal(of('1/2 או 1/4?', '1/2'), null, 'numbers are played on the keys');
});

test('tables 3, 6, 7, 8, 9 stay behind the 2/4/5/10 gate here too', () => {
  const pool = itemsForGrade('ב').filter((it) => it.skill === 'multiplication');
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
  assert.deepEqual(home.promptHtml('7 + 5 = ?', svg), { sum: true, html: '7 + 5 = ?' });
  assert.deepEqual(home.promptHtml('300 + 6 = ? (כתבו בלי פסיק)', svg), { sum: true, html: '300 + 6 = ?', note: '(כתבו בלי פסיק)' });
  assert.ok(!home.promptHtml('<img src=x> כמה?', svg).html.includes('<img'));
  assert.match(home.promptHtml('סִפרו: 🥁🥁🥁 — כמה יש?', svg).html, /— כמה יש\?$/);
  assert.equal((home.promptHtml('סִפרו: 🥁🥁🥁 — כמה יש?', svg).html.match(/<svg>drum/g) || []).length, 3);
});

test('a broken saved value starts clean instead of throwing', () => {
  for (const raw of [null, 'x', [], { got: 3, last: [], hist: null }]) assert.deepEqual(home.cleanStore(raw), { got: {}, last: {}, hist: {}, live: null });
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
