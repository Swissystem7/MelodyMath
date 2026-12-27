// A tablet that opened MelodyMath once keeps serving every page and script
// from the service-worker cache. Until this change the fetch handler was
// cache-first with no revalidation, so a fix merged to the site reached a
// returning tablet only when someone also bumped CACHE in sw.js. Seven fixes
// (#65-#71) changed cached files after v7 was set and none of them bumped it,
// so every tablet that had visited before kept running the old teacherStore.
// Then it answered from the cache and refreshed behind it, so a returning child
// met the old site once more after every release (the song home of #1164 showed
// only on the second visit). Now the network answers first, for a page and for its
// scripts, so one visit is one version. The cache answers when there is no network,
// when the server fails, and when a page takes too long. Offline behaviour is
// unchanged: saved files are served, an unsaved page falls back to index.html.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ORIGIN = 'https://tablet.test';
const swSource = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

function response(body, extra) {
  const res = Object.assign({ status: 200, type: 'basic', body: body }, extra || {});
  res.clone = function () { return response(body, extra); };
  return res;
}

function urlOf(key) {
  if (typeof key !== 'string') return key.url;
  return ORIGIN + '/' + key.replace(/^\.\//, '');
}

function request(rel, extra) {
  return Object.assign({ url: urlOf(rel), method: 'GET', mode: 'no-cors' }, extra || {});
}

function loadSw(opts) {
  const o = opts || {};
  const handlers = {};
  const store = new Map();
  Object.keys(o.cached || {}).forEach(function (rel) {
    store.set(urlOf(rel), response(o.cached[rel]));
  });
  const puts = [];
  const deleted = [];
  const fetchCalls = [];
  const failAdd = o.failAdd || new Set();
  const cache = {
    addAll: async function (list) {
      list.forEach(function (rel) { store.set(urlOf(rel), response('precached ' + rel)); });
    },
    add: async function (rel) {
      if (failAdd.has(rel)) throw new TypeError('missing ' + rel);
      store.set(urlOf(rel), response('precached ' + rel));
    },
    put: async function (req, res) {
      puts.push(urlOf(req));
      store.set(urlOf(req), res);
    },
  };
  const sandbox = {
    self: {
      addEventListener: function (name, fn) { handlers[name] = fn; },
      location: { origin: ORIGIN },
      skipWaiting: async function () { sandbox.skipped = true; },
      clients: { claim: async function () { sandbox.claimed = true; } },
    },
    caches: {
      open: async function () { return cache; },
      match: async function (req) { return store.get(urlOf(req)); },
      keys: async function () { return o.cacheNames || []; },
      delete: async function (name) { deleted.push(name); return true; },
    },
    fetch: function (req) {
      fetchCalls.push(req.url);
      return o.network ? o.network(req) : Promise.reject(new TypeError('offline'));
    },
    URL: URL,
    console: console,
    setTimeout: function (fn) { sandbox.tooSlow = fn; },
  };
  vm.runInNewContext(swSource, sandbox, { filename: 'sw.js' });
  return { handlers: handlers, store: store, puts: puts, deleted: deleted, fetchCalls: fetchCalls, sandbox: sandbox };
}

async function dispatchFetch(sw, req, client) {
  const ev = {
    request: req,
    clientId: client || '',
    resultingClientId: req.mode === 'navigate' ? 'page' : '',
    waited: [],
    responded: false,
    response: undefined,
    respondWith: function (p) { this.responded = true; this.response = p; },
    waitUntil: function (p) { this.waited.push(p); },
  };
  sw.handlers.fetch(ev);
  const res = ev.responded ? await ev.response : undefined;
  await Promise.all(ev.waited);
  return { ev: ev, res: res };
}

async function dispatchLifecycle(sw, name) {
  const waited = [];
  sw.handlers[name]({ waitUntil: function (p) { waited.push(p); } });
  await Promise.all(waited);
}

test('the first visit after a release runs the new page and the new scripts, and saves them', async () => {
  const sw = loadSw({
    cached: { './index.html': 'old index', './src/lib/teacherStore.js': 'old store' },
    network: async (req) => response(req.mode === 'navigate' ? 'new index' : 'new store'),
  });
  const page = await dispatchFetch(sw, request('./index.html', { mode: 'navigate' }));
  assert.equal(page.res.body, 'new index');
  const script = await dispatchFetch(sw, request('./src/lib/teacherStore.js'), 'page');
  assert.equal(script.res.body, 'new store');
  assert.equal(sw.store.get(urlOf('./index.html')).body, 'new index', 'saved for a visit without a network');
  assert.equal(sw.store.get(urlOf('./src/lib/teacherStore.js')).body, 'new store');
});

test('a page the network is slow to answer opens from the saved copy, with saved scripts only', async () => {
  let answer;
  const sw = loadSw({
    cached: { './check.html': 'old check', './src/lib/core.js': 'old core' },
    network: (req) => (req.mode === 'navigate' ? new Promise((resolve) => { answer = resolve; }) : Promise.resolve(response('new core'))),
  });
  const opening = dispatchFetch(sw, request('./check.html', { mode: 'navigate' }));
  sw.sandbox.tooSlow();
  await new Promise((resolve) => setImmediate(resolve));
  answer(response('new check'));
  assert.equal((await opening).res.body, 'old check');
  assert.equal((await dispatchFetch(sw, request('./src/lib/core.js'), 'page')).res.body, 'old core', 'not a new script under an old page');
  assert.equal(sw.store.get(urlOf('./check.html')).body, 'new check', 'the next visit has the new page');
  assert.equal(sw.store.get(urlOf('./src/lib/core.js')).body, 'new core');
});

test('a slow page that was never saved waits for the network, and a fast one ignores the clock', async () => {
  let answer;
  const slow = loadSw({ cached: { './index.html': 'home' }, network: () => new Promise((resolve) => { answer = resolve; }) });
  const opening = dispatchFetch(slow, request('./offer.html', { mode: 'navigate' }));
  slow.sandbox.tooSlow();
  await new Promise((resolve) => setImmediate(resolve));
  answer(response('offer'));
  assert.equal((await opening).res.body, 'offer', 'not the home page in its place');

  const fast = loadSw({ cached: { './index.html': 'old', './src/lib/core.js': 'old core' }, network: async () => response('new') });
  assert.equal((await dispatchFetch(fast, request('./index.html', { mode: 'navigate' }))).res.body, 'new');
  fast.sandbox.tooSlow();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal((await dispatchFetch(fast, request('./src/lib/core.js'), 'page')).res.body, 'new');
});

test('pictures, fonts and sounds come from the saved copy and are refreshed behind it', async () => {
  const sw = loadSw({ cached: { './src/fonts/rubik-latin.woff2': 'old font' }, network: async () => response('new font') });
  assert.equal((await dispatchFetch(sw, request('./src/fonts/rubik-latin.woff2'))).res.body, 'old font');
  assert.equal(sw.store.get(urlOf('./src/fonts/rubik-latin.woff2')).body, 'new font');
});

test('offline: a file that was never saved fails like any missing file', async () => {
  const sw = loadSw({ cached: {} });
  await assert.rejects(dispatchFetch(sw, request('./src/lib/nope.js')), /offline/);
});

test('a file that is not cached yet comes from the network and is stored', async () => {
  const sw = loadSw({ cached: {}, network: async () => response('fresh') });
  const out = await dispatchFetch(sw, request('./src/lib/measure.js'));
  assert.equal(out.res.body, 'fresh');
  assert.deepEqual(sw.puts, [urlOf('./src/lib/measure.js')]);
});

test('offline: a cached file is still served and nothing is overwritten', async () => {
  const sw = loadSw({ cached: { './src/lib/banks.js': 'cached banks' } });
  const out = await dispatchFetch(sw, request('./src/lib/banks.js'));
  assert.equal(out.res.body, 'cached banks');
  assert.equal(sw.puts.length, 0);
  assert.equal(sw.store.get(urlOf('./src/lib/banks.js')).body, 'cached banks');
});

test('offline: a navigation to an uncached page falls back to the cached index', async () => {
  const sw = loadSw({ cached: { './index.html': 'cached index' } });
  const out = await dispatchFetch(sw, request('./curriculum.html', { mode: 'navigate' }));
  assert.equal(out.res.body, 'cached index');
});

test('a non-200 network answer is passed through and not cached', async () => {
  const sw = loadSw({ cached: {}, network: async () => response('missing', { status: 404 }) });
  const out = await dispatchFetch(sw, request('./nope.js'));
  assert.equal(out.res.status, 404);
  assert.equal(sw.puts.length, 0);
});

test('a stale cache hit is not replaced by a failed or opaque network answer', async () => {
  const sw = loadSw({
    cached: { './src/lib/core.js': 'cached core' },
    network: async () => response('', { status: 503 }),
  });
  const out = await dispatchFetch(sw, request('./src/lib/core.js'));
  assert.equal(out.res.body, 'cached core');
  assert.equal(sw.puts.length, 0);
  assert.equal(sw.store.get(urlOf('./src/lib/core.js')).body, 'cached core');
});

test('POST and cross-origin requests are left to the browser', async () => {
  const sw = loadSw({ cached: {}, network: async () => response('x') });
  const post = await dispatchFetch(sw, request('./index.html', { method: 'POST' }));
  assert.equal(post.ev.responded, false);
  const other = await dispatchFetch(sw, { url: 'https://fonts.example/a.css', method: 'GET', mode: 'no-cors' });
  assert.equal(other.ev.responded, false);
  assert.equal(sw.fetchCalls.length, 0);
});

test('install precaches the asset list and activate drops the previous cache', async () => {
  // Read the live name so bumping CACHE in sw.js does not break this test.
  const current = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'sw.js'), 'utf8')
    .match(/const CACHE = '([^']+)'/)[1];
  const sw = loadSw({ cacheNames: ['melodymath-offline-v7', current, 'melodymath-offline-v6'] });
  await dispatchLifecycle(sw, 'install');
  assert.ok(sw.store.has(urlOf('./index.html')));
  assert.ok(sw.store.has(urlOf('./src/lib/teacherStore.js')));
  assert.equal(sw.sandbox.skipped, true);
  await dispatchLifecycle(sw, 'activate');
  assert.deepEqual(sw.deleted.sort(), ['melodymath-offline-v6', 'melodymath-offline-v7']);
  assert.equal(sw.sandbox.claimed, true);
});

test('install still activates when one non-shell precache URL is missing', async () => {
  const sw = loadSw({ failAdd: new Set(['./src/lib/teacherStore.js']) });
  await dispatchLifecycle(sw, 'install');
  assert.ok(sw.store.has(urlOf('./index.html')), 'the shell is cached');
  assert.equal(sw.store.has(urlOf('./src/lib/teacherStore.js')), false);
  assert.equal(sw.sandbox.skipped, true, 'a single miss does not reject install');
});
