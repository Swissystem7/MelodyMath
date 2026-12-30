// A redesign changes how the opening page looks, never what it holds.
// test/openingContent.json has every sentence, label and placeholder of the
// practice page as it was before the song home was put on top of it. All of them
// stay in the page, and the page stays visible under the song home.
// Wording that really has to change is changed here too, on purpose.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (rel) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
const { AREAS, GAMES } = require('../src/components/SongHome.js');

function stringsOf(html) {
  const body = html.slice(html.indexOf('<body'), html.indexOf('<script src="src/lib/musicEngine.js"'));
  const out = [];
  const add = (s) => { const t = s.replace(/\s+/g, ' ').trim(); if (/[\p{L}\d]/u.test(t)) out.push(t); };
  for (const m of body.matchAll(/<!--[\s\S]*?-->|<[^>]*>|[^<]+/g)) {
    if (m[0].startsWith('<!--')) continue;
    if (m[0][0] !== '<') add(m[0]);
    else for (const a of m[0].matchAll(/\b(?:placeholder|aria-label|alt)="([^"]*)"/g)) add(a[1]);
  }
  return [...new Set(out)];
}

test('every sentence of the opening page from before the song home is still on it', () => {
  const now = new Set(stringsOf(read('index.html')));
  const old = JSON.parse(read('test/openingContent.json'));
  assert.ok(old.length > 300);
  assert.deepEqual(old.filter((s) => !now.has(s)), []);
});

test('nothing of the practice page is hidden while the song home is open', () => {
  const css = read('src/components/songHomePage.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const hiding = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, , body]) => /display:\s*none|visibility:\s*hidden|opacity:\s*0[;\s]/.test(body)).map(([, sel]) => sel.trim());
  assert.deepEqual(hiding, [
    'html.sh-open.sh-solo body > :not(#songHome)', // a round, its song and the options fill the screen
    'html:not(.sh-open) #songHome',
    '#shMusic > .hidden', // a part this question does not have
    'html.sh-open #shBack, body.class-live #shBack',
    '.sh-back', // in print
  ]);
});

test('the areas on the opening page are all the tabs, and the games shelf has every music game that is open', () => {
  const html = read('index.html');
  assert.deepEqual(AREAS.map(([tab]) => tab), [...html.matchAll(/class="tab[^"]*" role="tab" id="tab-(\w+)"/g)].map((m) => m[1]));
  const panel = html.slice(html.indexOf('id="musicGames"'));
  const cards = [...panel.matchAll(/<section class="card mm-game" id="(\w+)" aria-label="[^"]+">/g)].map((m) => m[1]).filter((id) => id !== 'rpCard'); // the rhythm clock stands under every tab
  assert.deepEqual(GAMES.map(([id]) => id).sort(), cards.sort());
});

test('a musical way told on other numbers than the question says it is an example', () => {
  const line = read('index.html').match(/^function musicWayHtml.*$/m)[0];
  const html = new Function('mathHtml', `${line}; return musicWayHtml;`)((t) => t);
  const musicNote = 'מוטיב של 3 פְעָמוֹת שחוזר 4 פעמים: 12 פְעָמוֹת';
  assert.match(html({ prompt: '3 × 3 = ?', answer: 9, musicNote }), /<\/b> לדוגמה: מוטיב/);
  assert.match(html({ prompt: '3 × 4 = ?', answer: 12, musicNote }), /<\/b> מוטיב/);
  assert.match(html({ prompt: '45 + 30', answer: 75, musicNote: 'תיבה אחת היא 100%.' }), /<\/b> תיבה/);
  assert.equal(html({ prompt: '1' }), '');
});
