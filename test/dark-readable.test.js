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

const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('text on the orange buttons is dark in the dark theme and stays white in the light one', () => {
  for (const page of ['807.html', 'check.html', 'curriculum.html', 'demo.html', 'frequency.html',
    'functions.html', 'landing.html', 'program.html']) {
    const css = read(page);
    assert.deepEqual(css.match(/--on-accent:#\w+/g), ['--on-accent:#fff', '--on-accent:#1f1e1d'], page);
    assert.doesNotMatch(css, /background:\s*var\(--(?:purple|accent|teal|indigo)\);[^}]*[;\s]color:\s*#fff/, page);
  }
  assert.ok(ratio('#1f1e1d', '#e08264') >= 4.5);
  assert.ok(ratio('#1f1e1d', '#d97757') >= 4.5, 'a pressed button on functions.html and 807.html');
  // The two indigo states of curriculum.html keep white text in both themes.
  assert.match(read('curriculum.html'), /\.rem-badge\.mid\{background:#3730a3;color:#fff\}/);
  assert.match(read('curriculum.html'), /\.sound-btn:hover\{background:#4f46e5;color:#fff\}/);
  assert.match(read('src/lib/print.css'), /body\.mm-contrast\{[^}]*--on-accent:#fff;/);
});

test('the grade tag and the score of the two rhythm games are readable in the dark theme', () => {
  for (const page of ['clap-party.html', 'rhythm-fill.html']) {
    const color = read(page).match(/prefers-color-scheme: dark\)\{\.tag,\.hud \.score\{color:(#\w{6})\}/);
    assert.ok(color, page);
    assert.ok(ratio(color[1], '#322d3e') >= 4.5, `${page}: the tag on its own tint`);
    assert.ok(ratio(color[1], '#2b2a27') >= 4.5, `${page}: the score on the card`);
  }
});

test('the video link is pale on the teal header', () => {
  const color = read('src/components/songHomePage.css').match(/#main > header \.mm-demo-video-link \{ color: (#\w{6}); \}/);
  assert.ok(color);
  assert.ok(ratio(color[1], '#0a6672') >= 4.5);
});

test('the practice links of program.html keep their text in high contrast', () => {
  assert.match(read('src/lib/print.css'), /body\.mm-contrast \.links a\.go\{color:#fff!important\}/);
});

const mixOver = (fg, bg, pct) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(fg.slice(i, i + 2), 16) * pct + parseInt(bg.slice(i, i + 2), 16) * (1 - pct)).toString(16).padStart(2, '0')).join('');

test('the grade tag of the two rhythm games is readable in the light theme and in high contrast', () => {
  for (const page of ['clap-party.html', 'rhythm-fill.html']) {
    const css = read(page);
    const tint = mixOver('#6946e8', '#ffffff', 0.12);
    const tag = css.match(/\.tag\{[^}]*color:(#\w{6})/);
    assert.ok(tag, page + ': the tag names its ink');
    assert.ok(ratio(tag[1], tint) >= 4.5, `${page}: ${tag[1]} on its own tint ${tint} — the light-theme chip measured 3.62 with the brand violet`);
    const hc = css.match(/@media \(prefers-contrast: more\)\{\.tag\{color:(#\w{6})\}\}/);
    assert.ok(hc, page + ': a high-contrast rule for the tag');
    assert.ok(ratio(hc[1], tint) >= 4.5, page + ': high contrast on the light tint');
    const hcDark = css.match(/prefers-color-scheme: dark\) and \(prefers-contrast: more\)\{\.tag\{color:(#\w{6})\}\}/);
    assert.ok(hcDark, page + ': a dark high-contrast rule for the tag');
    assert.ok(ratio(hcDark[1], '#322d3e') >= 4.5, page + ': dark high contrast on the dark tint');
  }
});
