const test = require('node:test');
const assert = require('node:assert/strict');

const measure = require('../src/lib/measure');
const decimalWorlds = require('../src/lib/music/decimalWorlds');
const curriculum = require('../src/lib/curriculum');
const worksheets = require('../src/lib/worksheets');
const banks = require('../src/lib/banks');

test('measure.diagnoseMeasureError identifies ruler, clock, unit conversion, area/perimeter, and money misconceptions', () => {
  const rulerDiag = measure.diagnoseMeasureError({
    prompt: 'העצם מתחיל בשנתה 2 ונגמר בשנתה 7. מה אורכו?',
    ruler: { unit: 'cm', length: 5, start: 2 },
    given: 7,
    grade: 'א',
  });
  assert.ok(rulerDiag);
  assert.equal(rulerDiag.patternId, 'ruler_nonzero_start');
  assert.equal(rulerDiag.drill.answer, 5);
  assert.equal(rulerDiag.drill.ruler.start, 2);

  const clockDiag = measure.diagnoseMeasureError({
    prompt: 'איזו שעה מראה השעון?',
    clock: { hour: 3, minute: 0 },
    widget: 'clock',
    given: 12,
  });
  assert.ok(clockDiag);
  assert.equal(clockDiag.patternId, 'clock_hand_swap');
  assert.equal(clockDiag.drill.answer, 3);

  const convDiag = measure.diagnoseMeasureError({
    prompt: 'כמה גרם יש ב־3 ק״ג?',
    given: 300,
    grade: 'ד',
  });
  assert.ok(convDiag);
  assert.equal(convDiag.patternId, 'unit_conversion_factor');
  assert.equal(convDiag.drill.answer, 3000);

  const areaDiag = measure.diagnoseMeasureError({
    prompt: 'מהו השטח של מלבן שצלעותיו 5 ו־3?',
    given: 16,
    grade: 'ג',
  });
  assert.ok(areaDiag);
  assert.equal(areaDiag.patternId, 'area_perimeter_confusion');
  assert.equal(areaDiag.drill.answer, 15);

  const moneyDiag = measure.diagnoseMeasureError({
    prompt: 'קניתי ב־13 ₪ ושילמתי 20 ₪. כמה עודף?',
    given: 33,
    grade: 'ב',
  });
  assert.ok(moneyDiag);
  assert.equal(moneyDiag.patternId, 'money_change_error');
  assert.equal(moneyDiag.drill.answer, 7);
});

test('measure.diagnoseMeasureError covers ruler tick-count, volume/time conversions, and perimeter drills', () => {
  const tickDiag = measure.diagnoseMeasureError({
    prompt: 'מה אורך העצם בסרגל בס״מ?',
    ruler: { unit: 'cm', length: 5, start: 0 },
    given: 6,
    grade: 'א',
  });
  assert.ok(tickDiag);
  assert.equal(tickDiag.patternId, 'ruler_tick_count');
  assert.equal(tickDiag.drill.answer, 5);
  assert.equal(tickDiag.drill.ruler.start, 0);

  const volDiag = measure.diagnoseMeasureError({
    prompt: 'כמה מ״ל יש ב־2 ליטר?',
    given: 200,
    grade: 'ד',
  });
  assert.ok(volDiag);
  assert.equal(volDiag.patternId, 'unit_conversion_factor');
  assert.equal(volDiag.drill.answer, 2000);

  const timeDiag = measure.diagnoseMeasureError({
    prompt: 'כמה דקות יש ב־2 שעות?',
    given: 200,
    grade: 'ג',
  });
  assert.ok(timeDiag);
  assert.equal(timeDiag.patternId, 'unit_conversion_factor');
  assert.equal(timeDiag.drill.answer, 120);

  const perimDiag = measure.diagnoseMeasureError({
    prompt: 'מלבן שצלעותיו 5 ס״מ ו־3 ס״מ. מה ההיקף?',
    given: 15,
    grade: 'ב',
  });
  assert.ok(perimDiag);
  assert.equal(perimDiag.patternId, 'area_perimeter_confusion');
  assert.equal(perimDiag.drill.answer, 16);
});

test('decimalWorlds.diagnoseDecimalError identifies misconceptions and emits playable UI drills', () => {
  const cases = [
    {
      entry: { prompt: 'מה גדול יותר, 0.5 או 0.45? כתבו את הגדול.', answer: '0.5', given: '0.45', music: 'tenthNotes' },
      expectedPattern: 'longer_is_larger',
    },
    {
      entry: { prompt: 'במספר 3.46, איזו ספרה במקום המאיות?', answer: '6', given: '4', music: 'tenthNotes' },
      expectedPattern: 'place_value_mixup',
    },
    {
      entry: { prompt: '36.5 : 100 = ?', answer: '0.365', given: '3.65', music: 'tenthNotes' },
      expectedPattern: 'power_of_ten_shift',
    },
    {
      entry: { prompt: '2.5 + 1.25 = ?', answer: '3.75', given: '3.30', music: 'tenthsTogether' },
      expectedPattern: 'decimal_add_sub_align',
    },
    {
      entry: { prompt: 'כתבו כשבר עשרוני: 1/4', answer: '0.25', given: '0.4', music: 'tenthNotes' },
      expectedPattern: 'quarter_fraction_decimal',
    },
    {
      entry: { prompt: 'עגלו את 3.68 לעשיריות.', answer: '3.7', given: '3.6', music: 'tenthsTogether' },
      expectedPattern: 'decimal_rounding',
    },
  ];

  cases.forEach(({ entry, expectedPattern }) => {
    const diag = decimalWorlds.diagnoseDecimalError(entry);
    assert.ok(diag, expectedPattern);
    assert.equal(diag.patternId, expectedPattern);
    const spec = decimalWorlds.specForItem(diag.drill);
    assert.ok(spec, `remediation drill must be playable in decimalWorlds: ${expectedPattern}`);
    const uiHtml = decimalWorlds.html(spec, { remediation: diag.remediationHe });
    assert.match(uiHtml, /dcw-remediation/);
    assert.match(uiHtml, /dir="rtl"/);
  });
});

test('decimalWorlds.printableWidget produces RTL aids without revealing answers', () => {
  const placeDrill = decimalWorlds.DECIMAL_ERROR_PATTERNS.place_value_mixup.buildDrill({});
  const placeHtml = decimalWorlds.printableWidget(placeDrill);
  assert.match(placeHtml, /dir="rtl"/);
  assert.match(placeHtml, /שלמים/);
  assert.match(placeHtml, /עשיריות/);
  assert.match(placeHtml, /מאיות/);
  assert.ok(!placeHtml.includes(`>${placeDrill.answer}<`));

  const raceDrill = decimalWorlds.DECIMAL_ERROR_PATTERNS.longer_is_larger.buildDrill({});
  const raceHtml = decimalWorlds.printableWidget(raceDrill);
  assert.match(raceHtml, /dir="rtl"/);
  assert.match(raceHtml, /עשיריות/);
  assert.ok(!raceHtml.includes('0.5'));

  const quarterDrill = decimalWorlds.DECIMAL_ERROR_PATTERNS.quarter_fraction_decimal.buildDrill({});
  const quarterHtml = decimalWorlds.printableWidget(quarterDrill);
  assert.match(quarterHtml, /dir="rtl"/);
  assert.match(quarterHtml, /רבעים/);
  assert.ok(!quarterHtml.includes('0.25'));

  const tenthDrill = decimalWorlds.DECIMAL_ERROR_PATTERNS.place_value_mixup.buildDrill({
    prompt: 'כתבו כשבר עשרוני: 7/10',
  });
  assert.equal(tenthDrill.answer, '0.7');
  const cycleHtml = decimalWorlds.printableWidget(tenthDrill);
  assert.match(cycleHtml, /sheet-decimal-cycle/);
  assert.match(cycleHtml, /dir="rtl"/);
  assert.ok(!cycleHtml.includes('0.7'));

  const roundDrill = decimalWorlds.DECIMAL_ERROR_PATTERNS.decimal_rounding.buildDrill({});
  const roundHtml = decimalWorlds.printableWidget(roundDrill);
  assert.match(roundHtml, /sheet-decimal-hint/);
  assert.match(roundHtml, /dir="rtl"/);
});

test('decimalWorlds.diagnoseDecimalError falls back to Hebrew prompt patterns when no music spec matches', () => {
  const fallbackCases = [
    { prompt: 'סדרו מהקטן לגדול את השברים העשרוניים: 0.4, 0.35', expected: 'longer_is_larger' },
    { prompt: 'עגלו את המספר העשרוני 4.62', expected: 'decimal_rounding' },
    { prompt: 'מהו השבר העשרוני המתאים ל־1/4?', expected: 'quarter_fraction_decimal' },
    { prompt: 'חשבו עשרוני: 2.3 × 100', expected: 'power_of_ten_shift' },
    { prompt: 'קניתי ב־12.5 ₪, כמה עודף מ־20?', expected: 'decimal_add_sub_align' },
    { prompt: 'מהו ערך הספרה במספר העשרוני 4.5?', expected: 'place_value_mixup' },
  ];
  fallbackCases.forEach(({ prompt, expected }) => {
    const diag = decimalWorlds.diagnoseDecimalError({ prompt });
    assert.ok(diag, expected);
    assert.equal(diag.patternId, expected);
  });
});

test('curriculum.remediationTopicsForErrors maps repeated measurement and decimal errors to verified MATRIX topics', () => {
  const errors = [
    { prompt: 'מה גדול יותר, 0.5 או 0.45? כתבו את הגדול.', answer: '0.5', given: '0.45', music: 'tenthNotes', count: 3, grade: 'ה' },
    { prompt: 'העצם מתחיל בשנתה 2 ונגמר בשנתה 7. מה אורכו?', ruler: { unit: 'cm', length: 5, start: 2 }, given: 7, grade: 'א' },
    { prompt: 'העצם מתחיל בשנתה 3 ונגמר בשנתה 8. מה אורכו?', ruler: { unit: 'cm', length: 5, start: 3 }, given: 8, grade: 'א' },
    // Single one-off error should be excluded by default minCount=2
    { prompt: 'עגלו את 3.68 לעשיריות.', answer: '3.7', given: '3.6', music: 'tenthsTogether', count: 1, grade: 'ה' },
  ];

  const plan = curriculum.remediationTopicsForErrors(errors);
  assert.equal(plan.steps.length, 2);
  assert.equal(plan.steps[0].patternId, 'longer_is_larger');
  assert.equal(plan.steps[0].count, 3);
  assert.equal(plan.steps[0].verified, true);
  assert.ok(plan.steps[0].topicId);
  assert.match(plan.steps[0].topic, /שברים עשרוניים/);

  assert.equal(plan.steps[1].patternId, 'ruler_nonzero_start');
  assert.equal(plan.steps[1].count, 2);
  assert.equal(plan.steps[1].verified, true);
  assert.match(plan.steps[1].topic, /מדידת אורך/);
  assert.equal(plan.drills.length, 2);
  assert.equal(plan.topics.length, 2);

  // Disambiguate when an entry matches both decimal and measurement heuristics
  const bothPlan = curriculum.remediationTopicsForErrors([
    {
      prompt: 'העצם מתחיל בשנתה 1.5 ונגמר בשנתה 4.5',
      ruler: { unit: 'cm', length: 3, start: 1 },
      strand: 'decimals',
      count: 2,
    },
  ]);
  assert.equal(bothPlan.steps.length, 1);
  assert.equal(bothPlan.steps[0].strand, 'decimals');
});

test('curriculum.topicReviewPath attaches remediation plan for repeated decimal errors in history', () => {
  const row = curriculum.MATRIX.find((r) => r.grade === 'ה' && r.strand === 'decimals');
  assert.ok(row);
  const history = [
    { prompt: 'מה גדול יותר, 0.5 או 0.45? כתבו את הגדול.', answer: '0.5', given: '0.45', music: 'tenthNotes', grade: 'ה', correct: false },
    { prompt: 'מה גדול יותר, 0.09 או 0.1? כתבו את הגדול.', answer: '0.1', given: '0.09', music: 'tenthNotes', grade: 'ה', correct: false },
    { prompt: '2.5 + 1.25 = ?', answer: '3.75', given: '3.75', music: 'tenthsTogether', grade: 'ה', correct: true },
  ];
  const review = curriculum.topicReviewPath(row.topicId, history, banks.itemsForGrade('ה'));
  assert.ok(review);
  assert.ok(review.remediation);
  assert.equal(review.remediation.steps.length, 1);
  assert.equal(review.remediation.steps[0].patternId, 'longer_is_larger');
});

test('worksheets.buildRemediationWorksheet prioritizes adaptive drills and keeps sheet anonymous', () => {
  const sheet = worksheets.buildRemediationWorksheet({
    grade: 'ה',
    count: 6,
    seed: 11,
    nickname: 'כוכב_5',
    studentName: 'דניאל ישראלי',
    classCode: 'ה2',
    errors: [
      { prompt: '2.5 + 1.25 = ?', answer: '3.75', given: '3.30', music: 'tenthsTogether', count: 2, grade: 'ה' },
      { prompt: 'כמה ס״מ יש ב־3 מטרים?', given: 30, count: 2, grade: 'ד' },
    ],
  });

  assert.equal(sheet.noPii, true);
  assert.equal(sheet.studentName, '');
  assert.equal(sheet.nickname, 'כוכב_5');
  assert.equal(sheet.classCode, 'ה2');
  assert.equal(sheet.items.length, 6);
  assert.equal(sheet.remediationSteps.length, 2);
  assert.equal(sheet.items[0].remediationId, 'decimal_add_sub_align');
  assert.equal(sheet.items[1].remediationId, 'unit_conversion_factor');

  const paddedSheet = worksheets.buildRemediationWorksheet({
    grade: 'א',
    count: 24,
    seed: 1,
    nickname: 'צליל_1',
    errors: [
      { prompt: 'מה אורך העצם בסרגל בס״מ?', ruler: { unit: 'cm', length: 5, start: 0 }, given: 6, count: 2, grade: 'א' },
    ],
  });
  assert.equal(paddedSheet.items.length, 24);
  assert.equal(paddedSheet.items[0].remediationId, 'ruler_tick_count');
});

test('worksheets.renderWorksheetHtml renders RTL remediation summary, notes, and printable widgets with no script', () => {
  const sheet = worksheets.buildRemediationWorksheet({
    grade: 'א',
    count: 4,
    seed: 3,
    nickname: '#14',
    classCode: 'א1',
    withAnswers: true,
    errors: [
      { prompt: 'העצם מתחיל בשנתה 2 ונגמר בשנתה 7. מה אורכו?', ruler: { unit: 'cm', length: 5, start: 2 }, given: 7, count: 2, grade: 'א' },
      { prompt: 'במספר 3.46, איזו ספרה במקום המאיות?', answer: '6', given: '4', music: 'tenthNotes', count: 2, grade: 'ה' },
    ],
  });

  const html = worksheets.renderWorksheetHtml(sheet);
  assert.match(html, /class="sheet-page" dir="rtl"/);
  assert.match(html, /class="sheet-key" dir="rtl"/);
  assert.match(html, /sheet-remediation-summary/);
  assert.match(html, /sheet-remediation-note/);
  assert.match(html, /sheet-ruler-cm/);
  assert.match(html, /sheet-decimal-places/);
  assert.match(html, /#14/);
  assert.match(html, /א1/);
  assert.doesNotMatch(html, /<script/i);
});

test('no-PII sanitization strips full names, emails, and ID/phone numbers from remediation and gap worksheets', () => {
  assert.equal(worksheets.sanitizeAnonymousNickname('יוסי כהן'), '');
  assert.equal(worksheets.sanitizeAnonymousNickname('kid@school.il'), '');
  assert.equal(worksheets.sanitizeAnonymousNickname('0501234567'), '');
  assert.equal(worksheets.sanitizeAnonymousNickname('נועה_7'), 'נועה_7');
  assert.equal(worksheets.sanitizeAnonymousNickname('#12'), '#12');

  const sheet = worksheets.buildGapTargetedWorksheet({
    grade: 'ה',
    count: 4,
    seed: 9,
    studentName: 'רוני לוי',
    nickname: 'roni@example.com',
    classCode: 'ה3',
    errors: [
      { prompt: 'מה גדול יותר, 0.5 או 0.45? כתבו את הגדול.', answer: '0.5', given: '0.45', music: 'tenthNotes', count: 2 },
    ],
  });

  assert.equal(sheet.noPii, true);
  assert.equal(sheet.studentName, '');
  assert.equal(sheet.nickname, '');
  const html = worksheets.renderWorksheetHtml(sheet);
  assert.ok(!html.includes('רוני לוי'));
  assert.ok(!html.includes('roni@example.com'));
  assert.match(html, /הכינוי שלי: ___________/);
  assert.match(html, /כתבו כינוי, לא שם אמיתי/);
});

test('malformed, empty, or non-matching inputs are handled safely across the remediation flow', () => {
  assert.equal(measure.diagnoseMeasureError(null), null);
  assert.equal(measure.diagnoseMeasureError({ prompt: '2 + 3 = ?' }), null);
  assert.equal(decimalWorlds.diagnoseDecimalError(null), null);
  assert.equal(decimalWorlds.diagnoseDecimalError({ prompt: '2 + 3 = ?' }), null);
  assert.equal(decimalWorlds.printableWidget(null), '');

  const emptyPlan = curriculum.remediationTopicsForErrors([
    null,
    { prompt: '2 + 3 = ?', count: 5 },
    { prompt: 'מה גדול יותר, 0.5 או 0.45? כתבו את הגדול.', answer: '0.5', music: 'tenthNotes', correct: true, count: 4 },
  ]);
  assert.deepEqual(emptyPlan.steps, []);
  assert.deepEqual(emptyPlan.drills, []);
  assert.equal(emptyPlan.totalErrors, 0);
});

test('end-to-end flow: repeated measurement and decimal errors drive both UI widgets and RTL printable worksheet', () => {
  const repeatedErrors = [
    { prompt: '5 − 1.6 = ?', answer: '3.4', given: '4.6', music: 'tenthsTogether', count: 3, grade: 'ה' },
    { prompt: 'העצם מתחיל בשנתה 1 ונגמר בשנתה 6. מה אורכו?', ruler: { unit: 'cm', length: 5, start: 1 }, given: 6, count: 2, grade: 'א' },
  ];

  const plan = curriculum.remediationTopicsForErrors(repeatedErrors);
  assert.equal(plan.steps.length, 2);

  // UI side: decimal drill renders playable decimalWorlds widget; ruler drill renders cm ruler
  const decDrill = plan.drills.find((d) => d.remediationId === 'decimal_add_sub_align');
  const rulerDrill = plan.drills.find((d) => d.remediationId === 'ruler_nonzero_start');
  assert.ok(decDrill && rulerDrill);

  const decSpec = decimalWorlds.specForItem(decDrill);
  assert.ok(decSpec);
  assert.ok(decimalWorlds.soundEvents(decSpec).length > 0);
  const decUiHtml = decimalWorlds.html(decSpec, { remediation: decDrill.remediationNote });
  assert.match(decUiHtml, /snd-play/);

  const rulerUiHtml = measure.renderRulerHtml(rulerDrill.ruler);
  assert.match(rulerUiHtml, /מתחיל בשנתה 1 ונגמר בשנתה 6/);

  // Print side: anonymous RTL worksheet includes both drills and no PII
  const sheet = worksheets.buildRemediationWorksheet({
    grade: 'ה',
    count: 4,
    seed: 5,
    nickname: 'צליל_2',
    studentName: 'אביב ישראלי',
    classCode: 'ה1',
    errors: repeatedErrors,
  });
  const html = worksheets.renderWorksheetHtml(sheet);
  assert.match(html, /dir="rtl"/);
  assert.match(html, /צליל_2/);
  assert.ok(!html.includes('אביב ישראלי'));
  assert.match(html, /5 − 1\.6 = \?|1\.6/);
  assert.match(html, /העצם מתחיל בשנתה 1/);
});
