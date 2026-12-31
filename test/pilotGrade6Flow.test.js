// Grade-6 pilot units — the flow, not just the schema, and the completion
// of the pilot: with this set, every one of the 62 official rows of
// curriculum.js (grades א׳–ו׳) is practised by a pilot exercise.
const test = require('node:test');
const assert = require('node:assert/strict');

const C = require('../src/lib/curriculum.js');
const Cov = require('../pilot/js/coverage.js');
const U = require('../pilot/js/unit.js');
const K = require('../pilot/js/checks.js');

const G6 = ['order6-6', 'fracmul-6', 'decops-6', 'percent-6', 'circle-6', 'polygons-6', 'volume-6', 'average-6', 'data6-6'];

test('every grade-6 topic of curriculum.js is covered, and the pilot map is complete for all grades', () => {
  const m = Cov.map();
  const rows = m.rows.filter((r) => r.grade === 'ו');
  assert.deepEqual(rows.map((r) => r.id),
    ['mm-cur-50', 'mm-cur-51', 'mm-cur-52', 'mm-cur-53', 'mm-cur-54', 'mm-cur-55', 'mm-cur-56', 'mm-cur-57', 'mm-cur-58']);
  rows.forEach((r) => {
    assert.equal(r.status, 'covered', r.id + ' ' + r.topic);
    assert.ok(r.units.length >= 1, r.id);
  });
  assert.equal(C.rowsForGrade('ו').length, 9);
  assert.equal(m.rows.length, 62, 'the map carries every official row of every grade');
  assert.ok(m.rows.every((r) => r.status === 'covered'), 'no official topic is left without a pilot exercise');
});

test('a child who finishes a grade-6 unit gets a topic report with a status per topic', () => {
  G6.forEach((id) => {
    const unit = Cov.unitById(id);
    assert.ok(unit, id);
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
    U.topicReport({}, unit).forEach((row) => assert.equal(row.status, 'none', id + ' ' + row.topic));
  });
});

test('the before/after checks score a grade-6 child and show the move', () => {
  G6.forEach((id) => {
    const pre = K.checkFor(id, 'pre');
    const post = K.checkFor(id, 'post');
    assert.equal(pre.length, 3, id + ' pre');
    assert.equal(post.length, 3, id + ' post');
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
