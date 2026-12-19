const test = require('node:test');
const assert = require('node:assert/strict');
const store = require('../src/lib/teacherStore');

function memory() {
  const m = Object.create(null);
  return {
    getItem: (k) => (k in m ? m[k] : null),
    setItem: (k, v) => { m[k] = String(v); },
    removeItem: (k) => { delete m[k]; },
  };
}

test('makeChoices with fractions and symbols using seeded rng', () => {
  const seededRng = () => 0.5;
  const fractions = ['3/4', '½', '¼', '⅛'];
  fractions.forEach((ans) => {
    const opts = store.makeChoices(ans, seededRng);
    assert.equal(opts.length, 4);
    const expectedNorm = ans === '½' ? '1/2' : ans === '¼' ? '1/4' : ans === '⅛' ? '1/8' : ans;
    assert.ok(opts.includes(expectedNorm));
    assert.equal(new Set(opts).size, 4);
  });
});

test('numeric answer 0 never gives negative options in makeChoices', () => {
  const rng = () => 0.1;
  for (let i = 0; i < 20; i++) {
    const opts = store.makeChoices(0, rng);
    assert.equal(opts.length, 4);
    assert.ok(opts.includes(0));
    assert.equal(new Set(opts).size, 4);
    opts.forEach((n) => {
      assert.ok(typeof n === 'number');
      assert.ok(n >= 0);
    });
  }
});

test('non-numeric answer returns [String(answer)] in makeChoices', () => {
  const nonNumerics = ['hello', 'דור', 'abc'];
  nonNumerics.forEach((ans) => {
    const opts = store.makeChoices(ans, () => 0.5);
    assert.deepEqual(opts, [String(ans)]);
  });
});

test('loadWho with fake storage holding invalid JSON, non-object, or nothing', () => {
  const ls = memory();
  // Nothing / missing
  assert.deepEqual(store.loadWho(ls), { classCode: '', name: '' });

  // Invalid JSON
  ls.setItem(store.WHO_KEY, '{invalid json');
  assert.deepEqual(store.loadWho(ls), { classCode: '', name: '' });

  // Non-object (e.g. string or array or null)
  ls.setItem(store.WHO_KEY, '"just a string"');
  assert.deepEqual(store.loadWho(ls), { classCode: '', name: '' });

  ls.setItem(store.WHO_KEY, '[1, 2, 3]');
  assert.deepEqual(store.loadWho(ls), { classCode: '', name: '' });

  ls.setItem(store.WHO_KEY, 'null');
  assert.deepEqual(store.loadWho(ls), { classCode: '', name: '' });
});

test('storageKey and emptyRoster with empty or whitespace or null class code use default key', () => {
  const emptyCodes = ['', '   ', null, undefined];
  emptyCodes.forEach((code) => {
    assert.equal(store.storageKey(code), 'mm-roster-v1:default');
    assert.deepEqual(store.emptyRoster(code), { classCode: 'default', students: {} });
  });
});

test('defaultStorage when localStorage is missing or throws', () => {
  const origLocalStorage = global.localStorage;
  try {
    delete global.localStorage;
    const roster = store.loadRoster('כיתה', undefined);
    assert.equal(roster.classCode, 'כיתה');
    assert.deepEqual(roster.students, {});

    global.localStorage = {
      getItem: () => { throw new Error('Blocked'); },
      setItem: () => { throw new Error('Blocked'); },
    };
    const roster2 = store.loadRoster('כיתה', undefined);
    assert.equal(roster2.classCode, 'כיתה');
  } finally {
    if (origLocalStorage !== undefined) {
      global.localStorage = origLocalStorage;
    } else {
      delete global.localStorage;
    }
  }
});
