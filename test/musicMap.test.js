// music-map.html — every topic of every grade has a musical part and a worked example.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const url = require('node:url');
const vm = require('node:vm');
const map = require('../src/lib/curriculum/musicMap');
const core = require('../src/lib/core');
const home = require('../src/components/SongHome');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// The topics the page was asked to cover, written here on their own so that a
// row dropped from the data fails the test.
const TOPICS = {
  'א': ['חיבור עד 20', 'חיסור עד 20'],
  'ב': ['כפל', 'חילוק', 'ערך מקום'],
  'ג': ['שברים פשוטים', 'שטח והיקף'],
  'ד': ['שברים', 'מספרים עד מיליון', 'מרובעים'],
  'ה': ['שברים עשרוניים', 'חזקות', 'ממוצע'],
  'ו': ['אחוזים', 'יחס', 'מעגל', 'חקר נתונים'],
};
const PARTS = ['מקצב', 'ערכי תווים', 'לופים', 'פוליריתמיקה', 'מרווחים ותדרים', 'מבנה שיר'];

// Runs the page's own inline script and returns what it wrote.
function renderPage() {
  const els = { gradeJump: { innerHTML: '' }, musicMap: { innerHTML: '' } };
  const ctx = vm.createContext({ document: { getElementById: (id) => els[id] } });
  vm.runInContext(read('src/lib/curriculum/musicMap.js'), ctx, { filename: url.pathToFileURL(path.join(root, 'src/lib/curriculum/musicMap.js')).href });
  const html = read('music-map.html');
  const open = html.lastIndexOf('<script>') + '<script>'.length;
  vm.runInContext(html.slice(open, html.indexOf('</script>', open)), ctx, { filename: 'music-map.html inline script' });
  return els;
}

test('each grade lists exactly the requested topics', () => {
  assert.deepEqual(map.GRADES, Object.keys(TOPICS));
  for (const g of map.GRADES) assert.deepEqual(map.rowsForGrade(g).map((r) => r.topic), TOPICS[g], g);
  assert.equal(new Set(map.ROWS.map((r) => r.id)).size, map.ROWS.length);
});

test('the page shows every topic of every grade with its musical part, exercise and answer', () => {
  const els = renderPage();
  const sections = els.musicMap.innerHTML.split('<section ').slice(1);
  assert.equal(sections.length, 6);
  map.GRADES.forEach((g, i) => {
    assert.ok(sections[i].includes('<h2>כיתה ' + g + '׳</h2>'), g);
    assert.ok(els.gradeJump.innerHTML.includes('href="#grade-' + (i + 1) + '"'), g);
    assert.ok(sections[i].startsWith('class="grade-block" id="grade-' + (i + 1) + '"'), g);
    const rows = sections[i].split('<tr role="row" data-topic="').slice(1);
    assert.equal(rows.length, TOPICS[g].length, g);
    map.rowsForGrade(g).forEach((r, k) => {
      const at = g + ' ' + r.topic;
      assert.ok(rows[k].includes('>' + TOPICS[g][k] + '<small>'), at);
      assert.ok(PARTS.includes(r.componentHe), at);
      assert.ok(rows[k].includes('<b class="part">' + r.componentHe + '</b><span>' + r.how), at);
      assert.ok(r.how.length > 20 && /\d|ארבעה|מנגינה/.test(r.ask) && r.ask.includes('?') && r.answer, at);
      assert.ok(rows[k].includes(r.ask) && rows[k].includes('תשובה:</b> ' + r.answer), at);
      assert.ok(rows[k].includes('<bdi class="math" dir="ltr">'), at);
    });
  });
});

test('the page writes exactly the module\'s tables: one source link per topic, notes only where a row has one', () => {
  const html = map.GRADES.map((g) => map.gradeHtml(g));
  assert.equal(renderPage().musicMap.innerHTML, html.join(''));
  map.GRADES.forEach((g, i) => {
    const rows = map.rowsForGrade(g);
    assert.deepEqual([...html[i].matchAll(/href="([^"]+)" target="_blank" rel="noopener"/g)].map((m) => m[1]), rows.map((r) => r.sourceUrl), g);
    assert.equal(html[i].split('class="map-note"').length - 1, rows.filter((r) => r.note).length, g);
  });
});

test('a missing or unknown grade gives no rows and no table', () => {
  for (const g of [undefined, null, '', 'ז', 'a', 1, {}]) {
    assert.deepEqual(map.rowsForGrade(g), [], String(g));
    assert.equal(map.gradeHtml(g), '', String(g));
  }
});

test('a topic without a musical part, a grade or an example is refused, and text is escaped', () => {
  const row = (over) => ({ ...map.ROWS[0], ...over });
  for (const component of [undefined, '', 'drums', 'toString']) assert.throws(() => map.prepareRow(row({ component })), /no musical part/);
  for (const grade of [undefined, 'ז']) assert.throws(() => map.prepareRow(row({ grade })), /no grade/);
  for (const k of ['id', 'topic', 'how', 'ask', 'answer', 'math']) assert.throws(() => map.prepareRow(row({ [k]: '' })), new RegExp('has no ' + k));
  assert.equal(map.prepareRow(row({ component: 'form' })).componentHe, 'מבנה שיר');
  assert.equal(map.esc('<b a="1">&'), '&lt;b a=&quot;1&quot;&gt;&amp;');
});

test('all six musical parts are used', () => {
  assert.deepEqual([...new Set(map.ROWS.map((r) => r.componentHe))].sort(), PARTS.slice().sort());
});

test('every line of mathematics is true', () => {
  const value = (s) => {
    const js = s.trim().replace(/×/g, '*').replace(/:/g, '/').replace(/−/g, '-').replace(/³/g, '**3').replace(/,/g, '').replace(/([\d.]+)%/g, '($1/100)');
    assert.match(js, /^[\d\s.()+\-*/]+$/, s);
    return vm.runInNewContext(js);
  };
  for (const r of map.ROWS) {
    for (const line of r.math.split(' ; ')) {
      const sides = line.split('=').map(value);
      assert.ok(sides.length >= 2, r.id);
      sides.forEach((v) => assert.ok(Math.abs(v - sides[0]) < 1e-9, r.id + ': ' + line));
    }
  }
});

test('each answer is computed again from the numbers of its question', () => {
  const beats = (hits, n) => hits.map((h, i) => (hits[(i + 1) % hits.length] - h + n) % n);
  assert.deepEqual(beats([1, 3, 5, 7], 8), [2, 2, 2, 2]); // equal arcs: a square
  assert.deepEqual(beats([1, 2, 5, 6], 8), [1, 3, 1, 3]); // two diameters, unequal arcs: a rectangle
  const want = {
    add20: 8 + 5, sub20: 15 - 6, mult: 4 * 5, div: 30 / 5, place: 2 * 100 + 3 * 10 + 7,
    million: 1e6 / 100, decimal: (60 / 75) * 3, powers: 110 * 2 * 2 * 2, mean: (4 + 16 + 8 + 4) / 4,
    percent: (7 / 20) * 100, ratio: (12 / 3) * 2, circle: (3.14 * 40) / 8,
  };
  for (const [id, n] of Object.entries(want)) {
    const row = map.ROWS.find((r) => r.id === id);
    assert.ok(Math.abs(parseFloat(row.answer.replace(/,/g, '')) - n) < 1e-9, id + ': ' + row.answer);
  }
  const area = map.ROWS.find((r) => r.id === 'area');
  assert.deepEqual(area.answer.match(/\d+/g).map(Number), [3 * 8, 2 * (3 + 8)]);
});

test('every row quotes a Ministry document, and a topic taught in another grade says so', () => {
  for (const r of map.ROWS) {
    assert.match(r.sourceUrl, /^https:\/\/meyda\.education\.gov\.il\/files\/.+\.pdf#page=\d+$/, r.id);
    assert.ok(r.quote.length > 8, r.id);
    if (r.src[1] !== r.grade) assert.ok(r.note, r.id);
  }
  assert.match(map.ROWS.find((r) => r.id === 'unitfrac').note, /כיתה ד׳/);
});

test('the page is reachable from the shared nav, the home cards and the home menu, and works offline', () => {
  assert.match(core.siteNavHtml('index.html'), /href="music-map\.html"/);
  assert.match(core.siteNavHtml('music-map.html'), /href="music-map\.html" aria-current="page"/);
  assert.match(read('index.html'), /class="navcard" href="music-map\.html"/);
  assert.ok(home.PAGES.some((p) => p[0] === 'music-map.html'));
  const sw = read('sw.js');
  for (const f of ['music-map.html', 'src/lib/curriculum/musicMap.js']) assert.ok(sw.includes("'./" + f + "'"), f);
});
