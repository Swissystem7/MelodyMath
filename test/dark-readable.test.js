// In the dark theme the ink turns pale. A card that kept a fixed white background hid its own text.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (rel) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
const pages = ['curriculum.html', 'landing.html', 'offer.html', 'frequency.html', 'program.html', 'music-map.html'];

test('no card that shows theme ink keeps a fixed pale background', () => {
  for (const page of pages) {
    const css = read(page)
      .replace(/@media print\s*\{[\s\S]*?\n {2}\}/g, '')
      .replace(/body\.mm-contrast[^}]*\}/g, '');
    const rules = css.match(/[^{}]*\{[^{}]*\}/g) || [];
    for (const rule of rules) {
      if (!/background:[^;}]*(?:#fff\b|#ffffff|#f[0-9a-f]f[0-9a-f]{3})/i.test(rule)) continue;
      assert.match(rule, /[;{]color:#/, `${page}: ${rule.trim().slice(0, 80)}`);
    }
    assert.doesNotMatch(css, /style="[^"]*background:\s*#fff/i, page);
  }
});

test('plain links get a readable colour in the dark theme', () => {
  for (const css of ['src/sefirot.css', 'src/lib/print.css']) {
    assert.match(read(css), /prefers-color-scheme: ?dark\)\s*\{\s*:where\(a\)/, css);
  }
});

test('the pale game cards keep dark ink in the dark theme', () => {
  assert.match(read('src/sefirot.css'), /\.mm-game, \.first-run \{\s*--bg: #faf9f5; --card: #ffffff; --ink: #1f1e1d;/);
});

test('every status colour is lightened in the dark theme, not only two of them', () => {
  const css = read('src/lib/print.css');
  assert.match(css, /\.st-gap\{color:#e57373\}/);
  assert.match(css, /\.unverified\{color:#e58aa5\}/);
});

test('high contrast sets its own palette, so it is black on white in the dark theme too', () => {
  const css = read('src/lib/print.css');
  assert.match(css, /body\.mm-contrast\{\s*--bg:#fff;--card:#fff;--ink:#000;/);
  assert.match(css, /body\.mm-contrast #mm-site-nav a,body\.mm-contrast \.mm-skip\{color:#fff!important\}/);
});
