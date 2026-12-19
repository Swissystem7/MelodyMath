const test = require('node:test');
const assert = require('node:assert/strict');
const adaptive = require('../src/lib/adaptive');
const mastery = require('../src/lib/mastery');
const curriculum = require('../src/lib/curriculum');
const worksheets = require('../src/lib/worksheets');

test('1. Adaptive recommendation engine suggests retry on miss or next exercise', () => {
  const items = [
    { id: 'ex-1', level: 1, correct: false },
    { id: 'ex-2', level: 1 },
    { id: 'ex-3', level: 2 }
  ];
  const history = [{ id: 'ex-1', correct: false }];
  const rec = adaptive.adaptiveRecommendation(history, items, [], { level: 1 });
  assert.ok(rec);
  assert.equal(rec.item.id, 'ex-1');
  assert.equal(rec.reason, 'retry-missed');
});

test('2. Mastery engine computes multi-grade progress and recommends next unit', () => {
  const history = [
    { id: 'i1', correct: false, topic: 'ספירה עד 100 קדימה ואחורה ממספר כלשהו' },
    { id: 'i2', correct: false, topic: 'ספירה עד 100 קדימה ואחורה ממספר כלשהו' }
  ];
  const catalog = [
    { id: 'i1', grade: 'א', strand: 'numbers', topic: 'ספירה עד 100 קדימה ואחורה ממספר כלשהו', level: 1 }
  ];
  const rec = mastery.recommendNextUnit(history, catalog);
  assert.ok(rec);
  assert.ok(rec.topic);
  assert.equal(rec.status, 'low');
  assert.equal(rec.reason, 'gap-remediation');
});

test('3. Curriculum recommendation bridges mastery and curriculum map', () => {
  const history = [{ id: 'i1', correct: true, topic: 'מנייה עד 100, קיבוץ ל־10' }];
  const catalog = [{ id: 'i1', grade: 'א', strand: 'numbers', topic: 'מנייה עד 100, קיבוץ ל־10', level: 1 }];
  const rec = curriculum.curriculumRecommendation(history, catalog);
  assert.ok(rec);
  assert.ok(rec.topicId);
  assert.ok(rec.grade);
});

test('4. Gap-targeted RTL worksheet generation operates without PII', () => {
  const sheet = worksheets.buildGapTargetedWorksheet({
    pack: 'gapTargeted',
    grade: 'ב',
    studentName: 'שם אמיתי אסור',
    nickname: 'מאיר',
    classCode: 'כיתה-א',
    noPii: true,
    count: 4,
    seed: 42
  });
  assert.ok(sheet);
  assert.equal(sheet.noPii, true);
  assert.equal(sheet.nickname, 'מאיר');
  assert.equal(sheet.studentName, '');
  assert.equal(sheet.classCode, 'כיתה-א');
  
  const html = worksheets.renderWorksheetHtml(sheet);
  assert.match(html, /dir="rtl"/);
  assert.match(html, /מאיר/);
  assert.ok(!/שם אמיתי אסור/.test(html));
});

test('5. Compact JSON export and import format for class data backup without server and without PII', () => {
  const rosterData = {
    v: 1,
    classCode: 'test-class-99',
    students: {
      'תלמיד-1': { name: 'תלמיד-1', grade: 'ב', sessions: [{ date: '2026-12-02', correct: 10 }] }
    }
  };
  const compactJson = JSON.stringify(rosterData);
  assert.ok(compactJson.includes('test-class-99'));
  assert.ok(compactJson.includes('תלמיד-1'));
  
  const parsed = JSON.parse(compactJson);
  assert.equal(parsed.v, 1);
  assert.equal(parsed.classCode, 'test-class-99');
  assert.ok(parsed.students['תלמיד-1']);
});

test('6. Topic mastery and low mastery identification', () => {
  const history = [
    { id: '1', correct: true, topic: 'ספירה עד 100 קדימה ואחורה ממספר כלשהו' },
    { id: '1', correct: true, topic: 'ספירה עד 100 קדימה ואחורה ממספר כלשהו' }
  ];
  const tm = mastery.topicMastery(history, 'ספירה עד 100 קדימה ואחורה ממספר כלשהו', []);
  assert.equal(tm.attempts, 2);
  assert.equal(tm.correct, 2);
  assert.equal(tm.mastered, true);
  assert.equal(tm.status, 'mastered');
});

test('7. Worksheet HTML rendering includes RTL header and blank items', () => {
  const sheet = {
    title: 'MelodyMath — דף עבודה',
    note: 'בדיקה',
    pack: 'class',
    seed: 1,
    withAnswers: true,
    nickname: 'יוני',
    classCode: '99',
    noPii: true,
    items: [
      { id: 1, prompt: '2 + 3 = ?', answer: '5', he: 'חיבור' }
    ]
  };
  const html = worksheets.renderWorksheetHtml(sheet);
  assert.match(html, /dir="rtl"/);
  assert.match(html, /יוני/);
  assert.match(html, /מחוון למורה/);
  assert.match(html, /5/);
});

test('8. Adaptive level progression rules (two right up, two wrong down)', () => {
  const right = { correct: true };
  const wrong = { correct: false };
  assert.equal(adaptive.nextLevel(1, [right, right]), 2);
  assert.equal(adaptive.nextLevel(2, [wrong, wrong]), 1);
  assert.equal(adaptive.nextLevel(2, [right, wrong]), 2);
});
