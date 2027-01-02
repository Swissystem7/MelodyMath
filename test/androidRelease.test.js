const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('path');

const root = path.join(__dirname, '..');

// Extract a script element's body by string slicing, never by matching tag
// patterns with a regexp: the slice is anchored on an exact marker and the
// next literal closing tag, so there is no pattern an input can bypass.
function scriptBody(html, marker) {
  const start = html.indexOf(marker);
  assert.ok(start >= 0, 'script marker found: ' + JSON.stringify(marker));
  const bodyStart = start + marker.length;
  const end = html.indexOf('</' + 'script>', bodyStart);
  assert.ok(end > bodyStart, 'script body closes');
  return html.slice(bodyStart, end);
}

test('the Trusted Web Activity manifest points at the live Vercel app and not a bundled snapshot', () => {
  const twa = JSON.parse(fs.readFileSync(path.join(root, 'android', 'twa-manifest.json'), 'utf8'));
  assert.equal(twa.packageId, 'com.swissystem.melodymath');
  assert.equal(twa.host, 'melodymath.vercel.app');
  assert.equal(twa.name, 'MelodyMath');
  assert.equal(twa.launcherName, 'MelodyMath');
  assert.equal(twa.startUrl, '/?utm_source=pwa&utm_medium=app');
  assert.equal(twa.fullScopeUrl, 'https://melodymath.vercel.app/');
  assert.equal(twa.webManifestUrl, 'https://melodymath.vercel.app/manifest.webmanifest');
  assert.equal(twa.iconUrl, 'https://melodymath.vercel.app/icons/icon-512.png');
  assert.equal(twa.maskableIconUrl, 'https://melodymath.vercel.app/icons/icon-maskable-512.png');
  assert.doesNotMatch(JSON.stringify(twa), /github\.io/);
  assert.equal(twa.display, 'standalone');
  assert.equal(twa.fallbackType, 'customtabs');
  assert.equal(twa.enableNotifications, false);
  assert.equal(twa.signingKey.alias, 'melodymath');
  assert.equal(twa.signingKey.path, './android.keystore');
  assert.equal(twa.appVersionCode, 1);
  assert.deepEqual(twa.fingerprints, []);
  assert.equal(fs.existsSync(path.join(root, 'android', 'android.keystore')), false);
});

test('asset links stay an example until a real Play signing certificate exists', () => {
  const example = JSON.parse(fs.readFileSync(path.join(root, '.well-known', 'assetlinks.json.example'), 'utf8'));
  assert.equal(fs.existsSync(path.join(root, '.well-known', 'assetlinks.json')), false);
  assert.equal(example[0].target.package_name, 'com.swissystem.melodymath');
  assert.deepEqual(example[0].relation, ['delegate_permission/common.handle_all_urls']);
  assert.match(example[0].target.sha256_cert_fingerprints[0], /REPLACE_WITH/);
  const ignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
  assert.match(ignore, /\*\.keystore/);
  assert.match(ignore, /\*\.aab/);
});

test('the Play steps name the origin-root asset link and the Bubblewrap build', () => {
  const doc = fs.readFileSync(path.join(root, 'docs', 'android-release.md'), 'utf8');
  assert.match(doc, /https:\/\/melodymath\.vercel\.app\/\.well-known\/assetlinks\.json/);
  assert.match(doc, /https:\/\/melodymath\.vercel\.app\/privacy\.html/);
  assert.match(doc, /@bubblewrap\/cli@1\.27\.0/);
  assert.match(doc, /BUBBLEWRAP_KEYSTORE_PASSWORD/);
  assert.match(doc, /targetSdkVersion 36/);
  assert.match(doc, /com\.swissystem\.melodymath/);
  assert.match(doc, /27f66919302fb81cee74168a45df8feec3356bff/);
  assert.match(doc, /Android Debug/);
  assert.doesNotMatch(doc, /BEGIN (RSA |OPENSSH )?PRIVATE KEY/);
});

// Swissystem Studio launch measurement (21.12.2026): cookieless Vercel Web Analytics,
// QR scan counter and install events. Nothing about the child is sent.
// The beforeSend line is byte-for-byte the shared spec. The script tag is added from the same
// inline block (as @vercel/analytics inject() does) so the repo's local-file checks
// (check:html, tools/live-check.js) do not look for a platform path on disk.
const SNIPPET_LOADER = "s.defer=true;s.src='/_vercel/insights/script.js';d.head.appendChild(s)";
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('the entry pages load Vercel Web Analytics same-origin, with beforeSend keeping only utm_ params', () => {
  ['index.html', 'privacy.html', 'terms.html', 'go/melodymath-qr/index.html'].forEach((page) => {
    const html = read(page);
    const head = html.slice(0, html.indexOf('</head>'));
    assert.ok(head.includes(SNIPPET_LOADER), page + ' has no analytics script in <head>');
    assert.match(head, /<script data-analytics="vercel">/, page);
    assert.match(head, /window\.va\('beforeSend'/, page);
    assert.match(head, /k\.indexOf\('utm_'\)!==0\)u\.searchParams\.delete\(k\)/, page);
    assert.match(head, /u\.hash=''/, page);
    assert.doesNotMatch(html, /document\.cookie/, page);
  });
});

test('the beforeSend filter drops every non-utm param and the hash', () => {
  const html = read('index.html');
  const body = scriptBody(html, '<script data-analytics="vercel">');
  const calls = [];
  const win = {};
  const appended = [];
  const doc = { createElement: () => ({}), head: { appendChild: (el) => appended.push(el) } };
  new Function('window', 'document', body)(win, doc);
  assert.deepEqual(appended, [{ defer: true, src: '/_vercel/insights/script.js' }]);
  for (const args of win.vaq) calls.push(args);
  const before = calls.find((c) => c[0] === 'beforeSend')[1];
  const out = before({ url: 'https://melodymath.vercel.app/?name=Dana&utm_source=qr&class=3#x' });
  assert.equal(out.url, 'https://melodymath.vercel.app/?utm_source=qr');
  assert.deepEqual(before({ url: 'not a url' }), { url: 'not a url' });
});

test('the QR page counts a scan and redirects to the app with the launch UTM', () => {
  const html = read('go/melodymath-qr/index.html');
  const target = '/?utm_source=qr&utm_medium=print&utm_campaign=melodymath-launch&utm_content=qr-sticker';
  assert.match(html, /<html lang="he" dir="rtl">/);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.ok(html.includes("location.replace(target)"));
  assert.ok(html.includes("var target = '" + target + "'"));
  assert.match(html, /setTimeout\(function \(\) \{ if \(location\.replace\) location\.replace\(target\); else location\.href = target; \}, 500\)/);
  const escaped = target.replace(/&/g, '&amp;');
  assert.ok(html.includes('<noscript><meta http-equiv="refresh" content="0;url=' + escaped + '"></noscript>'));
  assert.ok(html.includes('href="' + escaped + '"'), 'visible fallback link');
  assert.match(html, /name: 'qr_scan', data: \{ app: 'melodymath' \}/);
});

test('install prompt and install are counted without touching the install UX', () => {
  const { trackPwaInstall } = require('../src/lib/core');
  const listeners = {};
  const sent = [];
  const win = { addEventListener: (type, fn) => { listeners[type] = fn; } };
  assert.equal(trackPwaInstall(win, 'melodymath'), true);
  const prompt = { preventDefault: () => { throw new Error('install UX must stay untouched'); } };
  listeners.beforeinstallprompt(prompt);
  win.va = (...args) => sent.push(args);
  listeners.beforeinstallprompt(prompt);
  listeners.appinstalled({});
  assert.deepEqual(sent, [
    ['event', { name: 'pwa_prompt_shown', data: { app: 'melodymath' } }],
    ['event', { name: 'pwa_installed', data: { app: 'melodymath' } }],
  ]);
  const other = {};
  trackPwaInstall({ addEventListener: (t, fn) => { other[t] = fn; }, va: (...a) => sent.push(a) });
  other.appinstalled();
  assert.deepEqual(sent[2], ['event', { name: 'pwa_installed', data: { app: 'melodymath' } }]);
  assert.equal(trackPwaInstall(null), false);
  assert.equal(trackPwaInstall({}), false);
});

test('the service worker precaches terms.html and leaves analytics to the network', () => {
  const sw = read('sw.js');
  assert.ok(sw.includes("'./terms.html'"));
  assert.ok(sw.includes("url.pathname.indexOf('/_vercel/') === 0) return;"));
});

test('privacy and terms are truthful and linked: cookieless counting, no ads, no accounts', () => {
  const privacy = read('privacy.html');
  assert.match(privacy, /Vercel Web Analytics/);
  assert.match(privacy, /בלי עוגיות/);
  assert.match(privacy, /pwa_installed/);
  assert.doesNotMatch(privacy, /ואין אנליטיקה/);
  assert.match(privacy, /href="terms\.html"/);
  const terms = read('terms.html');
  assert.match(terms, /<html lang="he" dir="rtl">/);
  assert.match(terms, /<main[^>]*id="main"[^>]*tabindex="-1"/);
  assert.match(terms, /href="privacy\.html"/);
  assert.match(terms, /https:\/\/github\.com\/Swissystem7\/swissystem7\.github\.io\/issues/);
  assert.match(terms, /אין פרסומות/);
  assert.doesNotMatch(terms, /@[a-z0-9-]+\.[a-z]{2,}|05\d-?\d{7}/i, 'no personal email or phone');
  assert.match(read('index.html'), /href="terms\.html"/);
});

test('install events are dropped silently when window.va never appears', () => {
  const { trackPwaInstall } = require('../src/lib/core');
  const listeners = {};
  const win = { addEventListener: (type, fn) => { listeners[type] = fn; } }; // no va, ever
  assert.equal(trackPwaInstall(win, 'melodymath'), true);
  listeners.beforeinstallprompt({});
  listeners.appinstalled({});
  // Reaching here without a throw is the assertion: send() no-ops without va.
});

test('the beforeSend filter behaves the same in every page that ships the snippet', () => {
  for (const page of ['index.html', 'privacy.html', 'terms.html', 'go/melodymath-qr/index.html']) {
    const html = read(page);
    const body = scriptBody(html, '<script data-analytics="vercel">');
    const win = {};
    const doc = { createElement: () => ({}), head: { appendChild: () => {} } };
    new Function('window', 'document', body)(win, doc);
    const before = win.vaq.map((a) => a).find((c) => c[0] === 'beforeSend')[1];
    assert.equal(before({ url: 'https://x.test/p?utm_a=1&utm_b=2#frag' }).url, 'https://x.test/p?utm_a=1&utm_b=2', page + ': utm-only keeps all utm, drops hash');
    assert.equal(before({ url: 'https://x.test/p' }).url, 'https://x.test/p', page + ': no query stays untouched');
    assert.equal(before({ url: 'https://x.test/p?session=9&utm_source=qr' }).url, 'https://x.test/p?utm_source=qr', page + ': non-utm dropped');
    const filtered = new URL(before({ url: 'https://x.test/p?session=9&utm_source=qr&fbclid=zz#part' }).url);
    assert.deepEqual([...filtered.searchParams.keys()], ['utm_source'], page + ': only utm params survive, checked as a URL object');
    assert.equal(filtered.hash, '', page + ': hash is empty, checked as a URL object');
  }
});

test('the QR page redirect runs: replace when available, href when it is not', () => {
  const html = read('go/melodymath-qr/index.html');
  const script = scriptBody(html, '<script>\n');
  const target = '/?utm_source=qr&utm_medium=print&utm_campaign=melodymath-launch&utm_content=qr-sticker';
  const run = (location) => {
    const events = [];
    let timer = null;
    const win = { va: (...a) => events.push(a) };
    new Function('window', 'location', 'setTimeout', script)(win, location, (fn) => { timer = fn; });
    assert.deepEqual(events, [['event', { name: 'qr_scan', data: { app: 'melodymath' } }]], 'scan counted before any redirect');
    assert.equal(typeof timer, 'function');
    timer();
  };
  const replaced = [];
  run({ replace: (u) => replaced.push(u) });
  assert.deepEqual(replaced, [target]);
  const loc = {};
  run(loc);
  assert.equal(loc.href, target, 'no location.replace: the href fallback navigates instead');
});

test('the browser boot of core.js wires the PWA install tracking onto the page', () => {
  const vm = require('node:vm');
  const src = read('src/lib/core.js');
  const listeners = {};
  const sent = [];
  const sandbox = {
    console,
    document: { readyState: 'loading', addEventListener: () => {} },
    addEventListener: (type, fn) => { listeners[type] = fn; },
    va: (...a) => sent.push(a),
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: require('node:path').join(__dirname, '..', 'src', 'lib', 'core.js') });
  assert.equal(typeof listeners.beforeinstallprompt, 'function', 'boot registered the prompt listener');
  assert.equal(typeof listeners.appinstalled, 'function', 'boot registered the install listener');
  listeners.appinstalled({});
  assert.deepEqual(JSON.parse(JSON.stringify(sent)), [['event', { name: 'pwa_installed', data: { app: 'melodymath' } }]]);
});
