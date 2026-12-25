// Regression test: when the browser blocks storage (any read of
// window.localStorage or window.sessionStorage throws a DOMException
// SecurityError), the home page modules and auto-mounted components must load
// and work without throwing, and normal storage behaviour stays unchanged.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const DataBeats = require('../src/components/DataBeats.js');
const TempoRuler = require('../src/components/TempoRuler.js');
const TimesTableGroove = require('../src/components/TimesTableGroove.js');
const FamilyJam = require('../src/components/FamilyJam.js');
const PolyChallengePad = require('../src/components/PolyChallengePad.js');
const RhythmPolygon = require('../src/components/RhythmPolygon.js');
const MasteryCheck = require('../src/lib/masteryCheck.js');
const Access = require('../src/lib/access.js');
const TeacherStore = require('../src/lib/teacherStore.js');
const Onboard = require('../src/lib/onboard.js');
const MyInstrument = require('../src/lib/myInstrument.js');
const JamKit = require('../src/components/jamKit.js');
const PolygonCheck = require('../src/lib/music/polygonCheck.js');
const SentryLoader = require('../src/lib/sentryLoader.js');

function securityError() {
  return new DOMException('The operation is insecure.', 'SecurityError');
}

function withBlockedStorage(fn) {
  const prevLS = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const prevSS = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw securityError(); },
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    get() { throw securityError(); },
  });
  try {
    return fn();
  } finally {
    if (prevLS) Object.defineProperty(globalThis, 'localStorage', prevLS);
    else delete globalThis.localStorage;
    if (prevSS) Object.defineProperty(globalThis, 'sessionStorage', prevSS);
    else delete globalThis.sessionStorage;
  }
}

function fakeEl() {
  return {
    innerHTML: '',
    hidden: false,
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    closest() { return null; },
  };
}

test('auto-mounted components and storage modules do not throw when localStorage/sessionStorage getters throw SecurityError', () => {
  withBlockedStorage(() => {
    // Sanity check: direct access actually throws SecurityError
    assert.throws(() => globalThis.localStorage, { name: 'SecurityError' });
    assert.throws(() => globalThis.sessionStorage, { name: 'SecurityError' });

    // Components that auto-mount on index.html load
    assert.doesNotThrow(() => DataBeats.mount(fakeEl()));
    assert.doesNotThrow(() => TempoRuler.mount(fakeEl()));
    assert.doesNotThrow(() => TimesTableGroove.mount(fakeEl()));
    assert.doesNotThrow(() => FamilyJam.mount(fakeEl()));
    assert.doesNotThrow(() => PolyChallengePad.mount(fakeEl()));
    assert.doesNotThrow(() => RhythmPolygon.mount(fakeEl()));

    // MasteryCheck tracker
    const tracker = MasteryCheck.createMasteryTracker();
    assert.equal(tracker.save(), false);

    // Core storage modules loaded on index.html
    assert.deepEqual(Access.loadAccess(), Access.DEFAULTS);
    assert.equal(Access.classClockVisible(), false);
    assert.doesNotThrow(() => Access.saveAccess({ contrast: true }));
    assert.deepEqual(TeacherStore.loadWho(), { classCode: '', name: '' });
    assert.deepEqual(TeacherStore.loadRoster('כיתה').students, {});
    assert.equal(Onboard.shouldShowOnboard(), false);
    assert.equal(MyInstrument.getMyInstrument(), null);
    assert.equal(JamKit.loadShowMusic('testGame'), true);
    assert.doesNotThrow(() => JamKit.saveShowMusic('testGame', false));
    assert.deepEqual(PolygonCheck.load(), { pre: null, post: null, retention: null });
    assert.equal(PolygonCheck.save(null, { pre: null, post: null, retention: null }), false);
    assert.deepEqual(SentryLoader.namesFromStorage(), []);
  });
});

test('inline a11y boot script in index.html does not throw when sessionStorage getter throws SecurityError', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  // Plain string search (no HTML regex): take the inline <script> block that mentions the a11y key.
  const keyAt = html.indexOf('mm_a11y_contrast');
  const openTag = '<script>';
  const start = keyAt < 0 ? -1 : html.lastIndexOf(openTag, keyAt);
  const end = start < 0 ? -1 : html.indexOf('</script>', keyAt);
  const a11yScript = start < 0 || end < 0 ? undefined : html.slice(start + openTag.length, end);
  assert.ok(a11yScript, 'inline a11y script found in index.html');

  const classes = new Set();
  const fakeDoc = {
    readyState: 'complete',
    body: {
      classList: {
        toggle(c, on) { if (on) classes.add(c); else classes.delete(c); },
        contains(c) { return classes.has(c); },
      },
    },
    getElementById() {
      return { setAttribute() {}, addEventListener() {} };
    },
    addEventListener() {},
  };
  const ctx = {
    document: fakeDoc,
    window: {},
  };
  Object.defineProperty(ctx, 'sessionStorage', {
    configurable: true,
    get() { throw securityError(); },
  });
  Object.defineProperty(ctx.window, 'sessionStorage', {
    configurable: true,
    get() { throw securityError(); },
  });
  assert.doesNotThrow(() => vm.runInNewContext(a11yScript, ctx));
});

test('with working localStorage, affected modules still read and persist normally', () => {
  const map = new Map();
  const mem = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
  };
  const prevLS = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: mem });
  try {
    const tracker = MasteryCheck.createMasteryTracker();
    tracker.record('t1', { stage: 'sound', correct: true });
    assert.equal(tracker.save(), true);
    assert.ok(map.has(MasteryCheck.STORAGE_KEY));

    const el = fakeEl();
    const handle = TimesTableGroove.mount(el);
    assert.ok(handle && handle.state);
    assert.ok(el.innerHTML.length > 0);
  } finally {
    if (prevLS) Object.defineProperty(globalThis, 'localStorage', prevLS);
    else delete globalThis.localStorage;
  }
});
