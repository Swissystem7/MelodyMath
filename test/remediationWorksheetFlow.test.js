const test = require('node:test');
const assert = require('node:assert/strict');

const MEASURE = require('../src/lib/measure');
const DECIMAL = require('../src/lib/music/decimalWorlds');
const CURRICULUM = require('../src/lib/curriculum');
const WORKSHEETS = require('../src/lib/worksheets');

// MM-AUTO-770: recurring measurement and decimal mistakes produce a tailored
// remediation exercise in the UI and on a printed, anonymous, RTL worksheet.

test('measure: a recurring ruler error builds a tailored ruler exercise', () => {
  const it = MEASURE.measureRemediationForError({ prompt: 'מה האורך בס״מ?', skill: 'measurement', count: 3 });
  assert.ok(it, 'builds a remediation item');
  assert.equal(it.sourceTemplate, 'measure-ruler-count');
  assert.equal(it.widget, 'ruler');
  assert.equal(it.remediation, true);
  assert.equal(it.strand, 'מדידות');
  assert.equal(it.answer, String(it.ruler.length), 'answer matches the drawn ruler');
  assert.ok(it.misconception.length > 10, 'carries the misconception it drills');
});

test('measure: a recurring clock error builds a clock exercise and reads 2:50', () => {
  const plain = MEASURE.measureRemediationForError({ prompt: 'מה השעה בשעון?', skill: 'measurement', count: 2 });
  assert.equal(plain.sourceTemplate, 'measure-clock-read');
  assert.equal(plain.widget, 'clock');
  assert.equal(plain.answer, '3:00');

  const withTime = MEASURE.measureRemediationForError({ prompt: 'מה השעה בשעון? 2:50', skill: 'measurement', count: 2 });
  assert.equal(withTime.answer, '2:50', 'parses the time out of the prompt');
  assert.equal(withTime.clock.minute, 50);
});

test('measure: a recurring unit-conversion error builds a metres→cm exercise', () => {
  const it = MEASURE.measureRemediationForError({ prompt: 'כמה ס״מ יש ב־3 מטרים?', skill: 'measurement', count: 2 });
  assert.equal(it.sourceTemplate, 'measure-unit-convert');
  assert.equal(it.answer, '300');
  assert.match(it.prompt, /3 מטרים/);
});

test('measure: a recurring money error builds a change exercise', () => {
  const it = MEASURE.measureRemediationForError({ prompt: 'כמה עודף מ־20 ₪?', skill: 'measurement', count: 4 });
  assert.equal(it.sourceTemplate, 'measure-money-change');
  assert.equal(it.answer, '3', 'change is paid minus cost');
});

test('measure: a decimals error is not treated as a measurement error', () => {
  const it = MEASURE.measureRemediationForError({ prompt: 'מה גדול יותר, 0.45 או 0.5?', skill: 'decimals', count: 2 });
  assert.equal(it, null, 'measure templates ignore decimal errors');
});

test('decimal: the "longer is larger" error builds a compare exercise', () => {
  const it = DECIMAL.decimalRemediationForError({ prompt: 'מה גדול יותר, 0.45 או 0.5? כתבו את הגדול.', skill: 'decimals', count: 2 });
  assert.equal(it.sourceTemplate, 'decimal-longer-larger');
  assert.equal(it.answer, '0.5', '0.5 is larger than 0.45');
  assert.match(it.misconception, /גדול יותר/);
});

test('decimal: a place-value error builds a tenths/hundredths exercise', () => {
  const it = DECIMAL.decimalRemediationForError({ prompt: 'במספר 0.45, איזו ספרה במקום העשיריות?', skill: 'decimals', count: 2 });
  assert.equal(it.sourceTemplate, 'decimal-place-value');
  assert.equal(it.answer, '4', 'the tenths digit of 0.45 is 4');
});

test('decimal: an add/subtract error builds a decimal arithmetic exercise', () => {
  const it = DECIMAL.decimalRemediationForError({ prompt: '0.5 + 0.25 = ?', skill: 'decimals', count: 2 });
  assert.equal(it.sourceTemplate, 'decimal-add-sub');
  assert.equal(it.answer, '0.75');
});

test('decimal: a measurement error is not treated as a decimal error', () => {
  const it = DECIMAL.decimalRemediationForError({ prompt: 'מה האורך בס״מ?', skill: 'measurement', count: 2 });
  assert.equal(it, null, 'decimal templates ignore measurement errors');
});

test('worksheet: only recurring errors (count ≥ 2) become remediation items', () => {
  const errors = [
    { prompt: 'מה האורך בס״מ?', skill: 'measurement', count: 3 },
    { prompt: 'מה השעה בשעון?', skill: 'measurement', count: 1 },
    { prompt: 'מה גדול יותר, 0.45 או 0.5? כתבו את הגדול.', skill: 'decimals', count: 2 },
  ];
  const sheet = WORKSHEETS.buildRemediationWorksheet({ errors, nickname: 'כיתה_א12' });
  assert.equal(sheet.recurringCount, 2, 'the count-1 clock error is not recurring');
  assert.equal(sheet.items.length, 2);
  const templates = sheet.items.map((i) => i.sourceTemplate).sort();
  assert.deepEqual(templates, ['decimal-longer-larger', 'measure-ruler-count']);
});

test('worksheet: the sheet is anonymous — a real name never reaches the page', () => {
  const sheet = WORKSHEETS.buildRemediationWorksheet({
    errors: [{ prompt: 'מה האורך בס״מ?', skill: 'measurement', count: 2 }],
    nickname: 'ילד_סודי',
    studentName: 'ישראל ישראלי',
    classCode: 'א12',
  });
  assert.equal(sheet.noPii, true);
  assert.equal(sheet.studentName, '', 'the real name is dropped');
  assert.equal(sheet.nickname, 'ילד_סודי', 'a safe nickname is kept');
  const html = WORKSHEETS.renderWorksheetHtml(sheet);
  assert.ok(!html.includes('ישראל ישראלי'), 'no real name in the printed sheet');
  assert.ok(html.includes('כינוי: ילד_סודי'), 'the nickname is shown instead');
});

test('worksheet: the printed sheet is RTL and the answer key shows the drilled misconception', () => {
  const sheet = WORKSHEETS.buildRemediationWorksheet({
    errors: [{ prompt: 'מה גדול יותר, 0.45 או 0.5? כתבו את הגדול.', skill: 'decimals', count: 2 }],
    withAnswers: true,
    nickname: 'בן_10',
  });
  const html = WORKSHEETS.renderWorksheetHtml(sheet);
  assert.match(html, /dir="rtl"/, 'the sheet is RTL');
  assert.match(html, /מחוון למורה/, 'the teacher answer key is present');
  assert.match(html, /0\.5/, 'the answer key shows the correct decimal');
});

test('curriculum: every remediation template id maps to a real topic row', () => {
  const ids = [
    'measure-clock-read', 'measure-ruler-count', 'measure-money-change', 'measure-unit-convert',
    'decimal-longer-larger', 'decimal-place-value', 'decimal-add-sub',
  ];
  ids.forEach((id) => {
    const t = CURRICULUM.topicForRemediation(id);
    assert.ok(t, id + ' maps to a topic');
    assert.ok(t.topicId, id + ' has a topicId');
    assert.ok(CURRICULUM.isValidTopicId(t.topicId), id + ' topicId is a real row');
  });
  assert.equal(CURRICULUM.topicForRemediation('no-such-template'), null);
});

test('worksheet: each remediation item is tagged with its curriculum topic', () => {
  const sheet = WORKSHEETS.buildRemediationWorksheet({
    errors: [{ prompt: 'מה האורך בס״מ?', skill: 'measurement', count: 2 }],
  });
  const it = sheet.items[0];
  assert.ok(it.topicId, 'item carries a topicId');
  assert.equal(it.strandHe, 'מדידות');
  assert.equal(it.topic, 'מדידת אורך (מתווך, ס״מ, סרגל)');
});

test('worksheet: a single occurrence produces no remediation items', () => {
  const sheet = WORKSHEETS.buildRemediationWorksheet({
    errors: [{ prompt: 'מה השעה בשעון?', skill: 'measurement', count: 1 }],
  });
  assert.equal(sheet.recurringCount, 0);
  assert.equal(sheet.items.length, 0);
});

test('worksheet: isRecurringError honours the default and a custom threshold', () => {
  assert.equal(WORKSHEETS.isRecurringError({ count: 2 }), true);
  assert.equal(WORKSHEETS.isRecurringError({ count: 1 }), false);
  assert.equal(WORKSHEETS.isRecurringError({ count: 1 }, 1), true);
  assert.equal(WORKSHEETS.isRecurringError(null), false);
});

test('worksheet: an error that matches no template yields no remediation item', () => {
  assert.equal(WORKSHEETS.remediationItemForError({ prompt: 'מהי 2+2?', skill: 'addition', count: 5 }), null);
});