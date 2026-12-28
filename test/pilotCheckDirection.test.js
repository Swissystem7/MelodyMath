// The short check before and after a pilot unit: an exercise runs left to right
// also inside a Hebrew page, so "14 − 8 = ?" is not read as "8 − 14".
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { CHECKS } = require('../pilot/js/checks.js');

const app = fs.readFileSync(path.join(__dirname, '..', 'pilot', 'js', 'app.js'), 'utf8');
const code = app.slice(app.indexOf('  const EXERCISE = '), app.indexOf('\n', app.indexOf('function checkHtml(')));
const checkHtml = new Function('esc', `${code}; return checkHtml;`)((s) => s);

const OPEN = '<span class="ltr">';
test('every exercise in a unit check is wrapped as left to right, and no word is', () => {
  let seen = 0;
  for (const q of Object.values(CHECKS).flatMap((c) => [...c.pre, ...c.post]).map((i) => i.q)) {
    const html = checkHtml(q), runs = html.split(OPEN).slice(1).map((part) => part.split('</span>')[0]);
    assert.equal(html.split(OPEN).join('').split('</span>').join(''), q, 'the words stay as they were');
    runs.forEach((r) => assert.doesNotMatch(r, /[\u0590-\u05ff]/, q));
    assert.doesNotMatch(html.split(OPEN).map((part, i) => (i ? part.split('</span>')[1] : part)).join(''), /\d\s*[−×=]\s*[\d?]/, q);
    seen += runs.length;
  }
  assert.ok(seen > 40);
  assert.equal(checkHtml('14 − 8 = ?'), '<span class="ltr">14 − 8 = ?</span>');
  assert.equal(checkHtml('סופרים בקפיצות של 20: 20, 40, 60, ?'), 'סופרים בקפיצות של 20: 20, 40, 60, ?');
});
