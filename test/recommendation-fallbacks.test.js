const test = require('node:test');
const assert = require('node:assert/strict');
const adaptive = require('../src/lib/adaptive');
const curriculum = require('../src/lib/curriculum');
const mastery = require('../src/lib/mastery');

// Runs fn with a browser-style global installed, and always removes it afterwards.
function withGlobal(name, value, fn) {
  globalThis[name] = value;
  try {
    return fn();
  } finally {
    delete globalThis[name];
  }
}

test('adaptiveRecommendation picks the next eligible item when nothing was missed', () => {
  const items = [
    { id: 'x1', level: 1 },
    { id: 'x2', level: 1 }
  ];
  assert.deepEqual(adaptive.adaptiveRecommendation([], items), {
    item: { id: 'x1', level: 1 },
    reason: 'next-adaptive',
    priority: 'normal'
  });
  const rec = adaptive.adaptiveRecommendation([{ id: 'x1', correct: true }], items);
  assert.equal(rec.reason, 'next-adaptive');
  assert.equal(rec.item.id, 'x2');
});

test('curriculumRecommendation falls back to the first matrix row without a mastery engine', () => {
  const rec = withGlobal('MM_MASTERY', {}, () => curriculum.curriculumRecommendation([], []));
  const first = curriculum.MATRIX[0];
  assert.deepEqual(rec, {
    topicId: first.topicId,
    topic: first.topic,
    grade: first.grade,
    strand: first.strand,
    reason: 'default'
  });
});

test('recommendNextUnit starts at the first counting topic when no curriculum topics exist', () => {
  const rec = withGlobal('MM_CURRICULUM', { MATRIX: [] }, () => mastery.recommendNextUnit([], []));
  assert.deepEqual(rec, {
    topicId: 'mm-cur-0',
    topic: 'ספירה עד 100 קדימה ואחורה ממספר כלשהו',
    grade: 'א',
    reason: 'start'
  });
});
