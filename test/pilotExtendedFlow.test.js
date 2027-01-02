'use strict';

// Activation of the long diagnostic in the pilot (MM-AUTO-757 follow-up):
// pilot/js/app.js must call the checks API with { extended: true } at every
// site, so a student in the live flow gets the 6-8 item form for the central
// units, and units without an extended form keep their regular check.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const K = require('../pilot/js/checks.js');
const appSrc = fs.readFileSync(path.join(__dirname, '..', 'pilot', 'js', 'app.js'), 'utf8');

const CENTRAL_UNITS = ['music-1', 'times-1', 'frac-4', 'place-1'];

test('every checkFor/score call site in pilot/js/app.js passes { extended: true }', () => {
  const calls = appSrc.split('\n').filter((l) => /K\.(checkFor|score)\(/.test(l));
  assert.ok(calls.length >= 4, 'expected at least 4 call sites, got ' + calls.length);
  for (const c of calls) {
    assert.ok(c.includes('{ extended: true }'), 'call site missing the extended flag: ' + c.trim());
  }
});

test('the live flow returns more than 3 items for every central unit and phase', () => {
  for (const unitId of CENTRAL_UNITS) {
    for (const phase of ['pre', 'post', 'later']) {
      const items = K.checkFor(unitId, phase, { extended: true });
      assert.ok(items.length > 3, unitId + '/' + phase + ' returned ' + items.length + ' items');
      assert.ok(items.length >= 6 && items.length <= 8, unitId + '/' + phase + ' returned ' + items.length + ', expected 6-8');
      const res = K.score(unitId, phase, {}, { extended: true });
      assert.equal(res.total, items.length);
    }
  }
});

test('units without an extended form keep their regular check when the flag is passed', () => {
  const regular = Object.keys(K.CHECKS).filter((id) => !CENTRAL_UNITS.includes(id));
  assert.ok(regular.length > 0);
  for (const unitId of regular.slice(0, 6)) {
    for (const phase of ['pre', 'post']) {
      const flagged = K.checkFor(unitId, phase, { extended: true });
      const plain = K.checkFor(unitId, phase);
      assert.deepEqual(flagged.map((i) => i.id), plain.map((i) => i.id), unitId + '/' + phase);
    }
  }
});
