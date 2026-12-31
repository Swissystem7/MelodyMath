// Grade-4 pilot units — the flow, not just the schema: a child takes the
// check before, works through a unit, takes the check after, and the topic
// report comes out of the results the app actually records. Also the
// coverage map: every grade-4 row of curriculum.js is practised.
const test = require('node:test');
const assert = require('node:assert/strict');

const C = require('../src/lib/curriculum.js');
const Cov = require('../pilot/js/coverage.js');
const U = require('../pilot/js/unit.js');
const K = require('../pilot/js/checks.js');

const G4 = ['million-4', 'partwhole-4', 'fracops-4', 'geo-4', 'lengthcal-4', 'shop-4', 'data-4', 'loops-4'];

test('every grade-4 topic of curriculum.js is covered by a pilot unit', () => {
  const m = Cov.map();
  const rows = m.rows.filter((r) => r.grade === 'ד');
  assert.deepEqual(rows.map((r) => r.id),
    ['mm-cur-31', 'mm-cur-32', 'mm-cur-33', 'mm-cur-34', 'mm-cur-35', 'mm-cur-36', 'mm-cur-37', 'g4-loops-patterns']);
  rows.forEach((r) => {
    assert.equal(r.status, 'covered', r.id + ' ' + r.topic);
    assert.ok(r.units.length >= 1, r.id);
  });
  assert.equal(C.rowsForGrade('ד').length, 8);
  // Grades ה׳–ו׳ are not in the pilot yet — the map stays honest about it.
  assert.equal(m.rows.filter((r) => r.grade === 'ה' || r.grade === 'ו').length, 0);
});

test('a child who finishes a grade-4 unit gets a topic report with a status per topic', () => {
  G4.forEach((id) => {
    const unit = Cov.unitById(id);
    assert.ok(unit, id);
    // The child answers the first topic's exercises right on the first try
    // and the rest right only on a later try.
    const firstTopic = unit.topics[0].id;
    const results = {};
    unit.questions.forEach((q) => {
      results[q.id] = q.topic === firstTopic
        ? { correct: true, firstTry: true }
        : { correct: true, firstTry: false };
    });
    const report = U.topicReport(results, unit);
    assert.equal(report.length, unit.topics.length, id + ': one report row per topic');
    report.forEach((row) => {
      assert.ok(row.done > 0, id + ' ' + row.topic + ': the topic was practised');
      assert.equal(row.total, unit.questions.filter((q) => q.topic === row.topic).length, id + ' ' + row.topic);
    });
    const strong = report.filter((r) => r.topic === firstTopic)[0];
    assert.equal(strong.status, 'ok', id + ': the first-try topic is ok');
    assert.equal(strong.rate, 1, id);
    if (unit.topics.length > 1) {
      const weak = report.filter((r) => r.topic !== firstTopic)[0];
      assert.equal(weak.status, 'gap', id + ': a topic solved only on later tries is a gap');
      assert.ok(U.gaps(results, unit).some((g) => g.topic === weak.topic), id + ': gaps() surfaces it');
    }
    // No results yet: every row is honestly 'none', not 'ok'.
    U.topicReport({}, unit).forEach((row) => assert.equal(row.status, 'none', id + ' ' + row.topic));
  });
});

test('the before/after checks score a grade-4 child and show the move', () => {
  G4.forEach((id) => {
    const pre = K.checkFor(id, 'pre');
    const post = K.checkFor(id, 'post');
    assert.equal(pre.length, 3, id + ' pre');
    assert.equal(post.length, 3, id + ' post');
    // Before: only the first item right. After: everything right.
    const preAnswers = {};
    pre.forEach((it, i) => { preAnswers[it.id] = i === 0 ? String(it.answer) : String(it.answer + 7); });
    const postAnswers = {};
    post.forEach((it) => { postAnswers[it.id] = String(it.answer); });
    const before = K.score(id, 'pre', preAnswers);
    const after = K.score(id, 'post', postAnswers);
    assert.equal(before.score, 1, id + ' before');
    assert.equal(after.score, 3, id + ' after');
    assert.equal(before.total, 3, id);
    assert.equal(after.total, 3, id);
  });
});
