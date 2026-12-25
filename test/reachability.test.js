const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const libDir = path.join(root, 'src', 'lib');

// Modules no page loads on purpose. Each needs a reason; a new module must
// either be loaded by a page or be added here with one.
const INTENTIONALLY_UNUSED = {
  'assignment.js': 'teacher assignment logic with no UI yet; the teacher tab keeps its rows through teacherStore.js',
  'dashboardLogic.js': 'class-dashboard aggregation with no UI yet; the class board renders from teacherStore.js',
  'dashboardStrings.js': 'Hebrew fallback copy required by the CommonJS dashboardLogic helper; no page loads either module directly',
  'instrumentLines.js': 'content-only data for the #687 variation engine (#673); no page uses it until that engine lands',
  'feedback.js': 'Node-only CommonJS (bare module.exports) that would throw in a browser; pages link the form directly',
  'narrationPlayer.js': 'pre-recorded Hebrew narration generator and audio player (Refs #515)',
  'partnerSchool.js': 'partner school 4-week pilot protocol and evaluation module (Refs #17)',
  'vendorPortfolio.js': 'vendor portfolio checklist and self-audit module (Refs #18)',
  'mult4Strategy.js': 'pure mental-math multiplication-by-4 double-double strategy helper awaiting UI integration',
  'divStrategy.js': 'pure division-as-equal-beat-sharing and inverse-multiplication helper awaiting UI integration',
  'clockMath.js': 'pure clock arithmetic, 12/24h conversion and quarter-hour fraction helper awaiting UI integration',
  'fractionArithmetic.js': 'pure fraction simplify/add and beats-in-a-bar helper awaiting UI integration',
  'geometryMath.js': 'pure geometry classification and note duration helper awaiting UI integration',
  'measurementConversion.js': 'pure metric conversion (including inverse centimeter/meter and millimeter/centimeter helpers) and rectangle/square helper awaiting UI integration',
  'measurementStrings.js': 'Node-only Hebrew labels and hints required by the CommonJS conversion helper; no page loads either module directly',
  'numberLineMath.js': 'pure number-line jump helper awaiting UI integration',
  'patternMath.js': 'pure pattern-cycle and next-element helper awaiting UI integration',
  'moneyMath.js': 'pure Israeli-currency bills/coins/change helper awaiting UI integration',
  'dataRepresentationMath.js': 'pure category-comparison and pictogram helper awaiting UI integration',
  'multPropertiesMath.js': 'pure multiplication-properties helper awaiting UI integration',
  'starProgressCard.js': 'child-friendly visual progress card helper module with star ratings and session progress chart awaiting UI integration',
  'focusGame.js': 'pure focus mini-game round, scoring and level helper awaiting UI integration',
  'practiceDaySummary.js': 'pure per-day practice summary helper (attempts, correct, accuracy) awaiting UI integration',
};

function loadedByPages() {
  const loaded = new Set();
  fs.readdirSync(root).filter((f) => f.endsWith('.html')).forEach((page) => {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    [...html.matchAll(/ src="src\/lib\/([^"]+\.js)"/g)].forEach((m) => { loaded.add(m[1]); });
  });
  return loaded;
}

test('every src/lib module is loaded by a page or listed as intentionally unused', () => {
  const loaded = loadedByPages();
  const unreachable = fs.readdirSync(libDir)
    .filter((f) => f.endsWith('.js'))
    .filter((f) => !loaded.has(f) && !Object.prototype.hasOwnProperty.call(INTENTIONALLY_UNUSED, f));
  assert.deepEqual(unreachable, []);
});

test('the intentionally-unused list names real files that really are unused, each with a reason', () => {
  const loaded = loadedByPages();
  Object.keys(INTENTIONALLY_UNUSED).forEach((f) => {
    assert.ok(fs.existsSync(path.join(libDir, f)), f + ' does not exist');
    assert.ok(!loaded.has(f), f + ' is loaded by a page; drop it from the list');
    assert.ok(INTENTIONALLY_UNUSED[f].length > 20, f + ' needs a reason');
  });
});

test('measurement conversion keeps its Hebrew labels with the conversion logic', () => {
  const helper = fs.readFileSync(path.join(libDir, 'measurementConversion.js'), 'utf8');
  assert.match(helper, /MEASUREMENT_UNIT_LABELS/);
  assert.match(helper, /MEASUREMENT_HINTS/);
  assert.match(helper, /require\(["']\.\/measurementStrings["']\)/);
  for (const type of [
    'metersToCentimeters', 'centimetersToMeters',
    'centimetersToMillimeters', 'millimetersToCentimeters',
    'metersToMillimeters', 'millimetersToMeters',
    'kilometersToMeters', 'metersToKilometers',
  ]) {
    assert.ok(helper.includes(type), type + ' missing from the conversion table');
  }
});

test('index.html draws every widget the question banks use', () => {
  const { allItems } = require('../src/lib/banks.js');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const widgets = new Set(allItems().map((it) => it.widget).filter(Boolean));
  assert.ok(widgets.size >= 7, 'expected the bank widgets, got ' + [...widgets].join(','));
  widgets.forEach((w) => {
    assert.ok(html.includes("item.widget==='" + w + "'"), 'renderWidget has no branch for ' + w);
  });
});

test('geometry prompts get the glyphs of the shapes they name, in reading order', () => {
  const { shapesInText, renderShapesHtml } = require('../src/lib/geometryShapes.js');
  assert.deepEqual(shapesInText('משולש, ריבוע ומחומש — מיינו'), ['triangle', 'square', 'pentagon']);
  assert.deepEqual(shapesInText('איזו משתי הצורות: מלבן או מחומש?'), ['rectangle', 'pentagon']);
  assert.deepEqual(shapesInText('זווית ישרה שווה לכמה מעלות?'), []);
  assert.deepEqual(shapesInText(null), []);
  assert.equal(renderShapesHtml('זווית ישרה'), '');
  const html = renderShapesHtml('למשולש יש כמה צלעות?');
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /▲/);
});

test('banks refactored validation and tag helpers handle valid and edge cases', () => {
  const banks = require('../src/lib/banks.js');
  // hasRequiredTags
  assert.equal(banks.hasRequiredTags(null), false);
  assert.equal(banks.hasRequiredTags('not-an-object'), false);
  assert.equal(banks.hasRequiredTags({}), false);
  assert.equal(banks.hasRequiredTags({ grade: '', strand: 'מספרים', standard: 'st' }), false);
  assert.equal(banks.hasRequiredTags({ grade: 'א', strand: '   ', standard: 'st' }), false);
  assert.equal(banks.hasRequiredTags({ grade: 'א', strand: 'מספרים', standard: '' }), false);
  assert.equal(banks.hasRequiredTags({ grade: 'א', strand: 'מספרים ופעולות', standard: 'ספירה' }), true);

  // isShippable
  assert.equal(banks.isShippable(null), false);
  assert.equal(banks.isShippable({ grade: 'Z' }), false);
  assert.equal(banks.isShippable({ grade: 'א', skill: 'nonexistent' }), false);
  assert.equal(banks.isShippable({ grade: 'א', skill: 'addition', strand: 's', standard: 'std', prompt: '', answer: 1 }), false);
  assert.equal(banks.isShippable({ grade: 'א', skill: 'addition', strand: 's', standard: 'std', prompt: 'p', answer: '' }), false);
  assert.equal(banks.isShippable({ grade: 'א', skill: 'addition', strand: 'מספרים ופעולות', standard: 'חיבור', prompt: '1+1', answer: 2 }), true);

  // hearOf
  assert.equal(banks.hearOf(null), null);
  assert.equal(banks.hearOf([]), null);
  assert.equal(banks.hearOf([0]), null);
  assert.equal(banks.hearOf([13]), null);
  assert.equal(banks.hearOf(['abc']), null);
  assert.deepEqual(banks.hearOf([1, '5', 12]), [1, 5, 12]);

  // isDataOrTimeItem & gapTargetedItems
  assert.equal(banks.isDataOrTimeItem(null), false);
  const dataItem = { strand: banks.STRAND.DATA, skill: 'data' };
  assert.equal(banks.isDataOrTimeItem(dataItem), true);
  const targeted = banks.gapTargetedItems({ grade: 'א', errors: [{ prompt: 'test' }] });
  assert.ok(Array.isArray(targeted));

  // non-object opts (covers normalizeGapOptions fallback)
  const targetedByGrade = banks.gapTargetedItems('ב');
  assert.ok(Array.isArray(targetedByGrade));

  // errors with matching skill and matching he (covers isMatchingSkill and handleSingleError skill loop)
  const targetedWithSkill = banks.gapTargetedItems({
    grade: 'ב',
    errors: [
      { skill: 'measurement' },
      { skill: 'נתונים' },
    ],
  });
  assert.ok(Array.isArray(targetedWithSkill));
});

test('tempoRuler extreme BPM values, invalid inputs and boundary ticks hardening checks', () => {
  const tr = require('../src/lib/music/tempoRuler.js');

  // validBpm / bpmToSeconds / secondsToBeats edge cases
  assert.equal(tr.bpmToSeconds(4, 0), null);
  assert.equal(tr.bpmToSeconds(4, -60), null);
  assert.equal(tr.bpmToSeconds(4, 500), null);
  assert.equal(tr.bpmToSeconds(4, NaN), null);
  assert.equal(tr.bpmToSeconds(4, null), null);
  assert.equal(tr.bpmToSeconds(NaN, 120), null);
  assert.equal(tr.bpmToSeconds(Infinity, 120), null);

  assert.equal(tr.secondsToBeats(2, 0), null);
  assert.equal(tr.secondsToBeats(2, -120), null);
  assert.equal(tr.secondsToBeats(2, 600), null);
  assert.equal(tr.secondsToBeats(NaN, 120), null);
  assert.equal(tr.secondsToBeats(2, NaN), null);

  // convertUnits edge cases
  assert.equal(tr.convertUnits(NaN, 'beat', 'second', { bpm: 60 }), null);
  assert.equal(tr.convertUnits(4, 'unknownUnit', 'beat', { bpm: 60 }), null);
  assert.equal(tr.convertUnits(4, 'beat', 'unknownUnit', { bpm: 60 }), null);
  assert.equal(tr.convertUnits(4, 'beat', 'bar', { beatsPerBar: 0 }), null);
  assert.equal(tr.convertUnits(4, 'beat', 'bar', { beatsPerBar: -4 }), null);
  assert.equal(tr.convertUnits(4, 'beat', 'bar', { beatsPerBar: NaN }), null);

  // compareLengths edge cases
  assert.equal(tr.compareLengths({ value: 1, unit: 'beat' }, { value: NaN, unit: 'beat' }), null);
  assert.equal(tr.compareLengths({ value: 1, unit: 'unknown' }, { value: 1, unit: 'beat' }), null);

  // measureWithSticks edge cases
  assert.equal(tr.measureWithSticks(-1, 'beat'), null);
  assert.equal(tr.measureWithSticks(4, 'nonexistentStick'), null);
  assert.equal(tr.measureWithSticks(NaN, 'beat'), null);

  // stickPlan edge cases
  assert.deepEqual(tr.stickPlan('beat', -5, 120), []);
  assert.deepEqual(tr.stickPlan('beat', 10, 0), []);
  assert.deepEqual(tr.stickPlan('unknown', 4, 120), []);

  // label & phaseAt & report edge cases
  assert.equal(tr.label(5, 'unknown'), '5');
  assert.deepEqual(tr.phaseAt(null, 0), { phase: 'pre' });
  assert.equal(tr.report(null), null);
});

