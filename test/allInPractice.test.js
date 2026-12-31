// As shipped, nothing is kept out of daily practice: the owner has not decided
// to hide the exercises a class does not learn this year (notThisYear.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const N = require('../src/lib/curriculum/notThisYear');
const B = require('../src/lib/banks');
const LOOP = require('../src/lib/playLoop');
const PL = require('../src/components/PlayLoopScreen');

const ids = (list) => list.map((it) => it.id);

test('the hiding is off, and the list is kept as a record', () => {
  assert.equal(N.HIDE, false);
  assert.equal(N.ids().length, 35);
  assert.deepEqual(B.allItems().filter((it) => N.isHidden(it)), []);
});

test('daily practice draws from the whole bank in every grade', () => {
  assert.deepEqual(ids(B.practiceItems()), ids(B.allItems()));
  B.GRADES.forEach((g) => {
    assert.deepEqual(ids(B.practiceForGrade(g)), ids(B.itemsForGrade(g)), g);
    B.skillsForGrade(g).forEach((s) => assert.deepEqual(ids(B.rowsOf(s, g)), ids(B.rowsOf(s, g, true)), g + ' ' + s));
  });
});

test('each of the 35 is back where practice and the game look', () => {
  N.ids().forEach((id) => {
    const it = B.allItems().find((x) => x.id === id);
    assert.ok(it, id);
    assert.ok(ids(B.practiceItems([it.skill], it.grade)).includes(id), id);
    assert.ok(ids(B.itemsAtLevel(it.skill, it.level, it.grade)).includes(id), id);
    assert.equal(ids(PL.itemsFor(it.grade)).includes(id), LOOP.playable(it), id);
  });
});
