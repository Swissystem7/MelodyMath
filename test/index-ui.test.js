const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('home has no fake pro upgrade, streak badge, or leftover paywall chrome', () => {
  assert.doesNotMatch(indexHtml, /rmUpgradeBtn|שדרוג לפרו|rmProBadge|rmParentPro|rmStreakBadge/);
});

test('the teacher tab has a class board and a parent letter, not a paywall', () => {
  assert.match(indexHtml, /id="classBoard"/);
  assert.match(indexHtml, /id="parentLetter"/);
  assert.match(indexHtml, /מכתב קצר הביתה/);
  assert.match(indexHtml, /id="firstRun"/);
  assert.match(indexHtml, /id="beatMode"/);
  assert.match(indexHtml, /id="certCard"/);
  assert.match(indexHtml, /לא הצטיינות/);
  assert.doesNotMatch(indexHtml, /checkout|stripe|תשלום עכשיו/i);
  assert.match(indexHtml, /offer\.html/);
  assert.match(indexHtml, /חינם לתמיד/);
});

test('home is the elementary product: grade picker, coverage link, no mixed sonify hero', () => {
  assert.match(indexHtml, /id="gradePick"/);
  assert.match(indexHtml, /curriculum\.html/);
  assert.match(indexHtml, /id="rmWidget"/);
  assert.match(indexHtml, /תרגול לפי כיתה/);
  assert.match(indexHtml, /src\/lib\/mastery\.js/);
  assert.match(indexHtml, /src\/lib\/numberLine\.js/);
  assert.match(indexHtml, /src\/lib\/bar44\.js/);
});

test('teacher report escapes imported item text before injecting it into HTML', () => {
  // importRoster() stores session items from a pasted JSON file as-is, so
  // prompt / skill / kind must be escaped at render time, like student names.
  const report = indexHtml.match(/function renderTeacherReport\(\)[\s\S]*?\n/)[0];
  assert.match(report, /<td>\$\{escapeHtml\(s\.skill\)\}<\/td>/);
  // mathHtml escapes too (see mathBidi.test.js) and keeps "40 + 40 = ?" LTR.
  assert.match(report, /<li>\$\{mathHtml\(e\.prompt\)\}/);
  assert.match(report, /escapeHtml\(e\.skill\)/);
  assert.match(report, /escapeHtml\(KIND_HE\[s\.kind\]\|\|s\.kind\)/);
  assert.doesNotMatch(report, /\$\{s\.skill\}|\$\{e\.prompt\}|\|\|s\.kind\}/);
  assert.match(indexHtml, /escapeHtml\(KIND_HE\[r\.lastKind\]\|\|r\.lastKind\)/);
});

test('the who form refuses a name the roster refuses instead of saying it was saved', () => {
  // upsertStudent() returns null for a prototype-key name (constructor,
  // __proto__). Before this check the form still set `who`, showed the saved
  // line, and every answer afterwards was dropped because startSession() was null.
  const vm = require('node:vm');
  const store = require('../src/lib/teacherStore');
  const src = indexHtml.match(/function saveWhoFromForm\(\)[\s\S]*?\n/)[0];
  function run(typed) {
    const fields = { classCode: { value: 'שילוב' }, studentName: { value: typed }, whoStatus: { textContent: '' } };
    const calls = [];
    const ctx = {
      $: (id) => fields[id],
      normalizeCode: store.normalizeCode,
      studentLabel: store.studentLabel,
      upsertStudent: (code, name) => { calls.push(['upsert', code, name]); return {}; },
      saveWho: (w) => { calls.push(['saveWho', w.classCode, w.name]); },
      endTeacherSession: () => { calls.push(['end']); },
      applyWhoToForm: () => {}, renderTeacherReport: () => {}, renderClassBoard: () => {}, renderClassKids: () => {},
      ppRenderReport: () => {},
      who: { classCode: '', name: '' }, openSess: null,
    };
    vm.createContext(ctx);
    vm.runInContext(src + '\nsaveWhoFromForm();', ctx);
    return { calls, status: fields.whoStatus.textContent, who: ctx.who };
  }
  const bad = run('constructor');
  assert.deepEqual(bad.calls, []);
  assert.equal(bad.who.name, '');
  assert.match(bad.status, /שם/);
  const good = run('  נועה ');
  assert.deepEqual(good.calls, [['upsert', 'שילוב', 'נועה'], ['saveWho', 'שילוב', 'נועה']]);
  assert.equal(good.who.name, 'נועה');
  assert.equal(run('').calls.length, 0);
});

test('index.html provides Smartboard mode toggle and classroom projection styles', () => {
  assert.match(indexHtml, /id="smartboardToggle"/);
  assert.match(indexHtml, /\.smartboard-mode/);
  assert.match(indexHtml, /toggleSmartboard/);
});

test('index.html provides Quick QR Code modal and WhatsApp share for classrooms', () => {
  assert.match(indexHtml, /id="qrShareBtn"/);
  assert.match(indexHtml, /id="qrModal"/);
  assert.match(indexHtml, /id="qrCloseBtn"/);
  assert.match(indexHtml, /id="copyLinkBtn"/);
  assert.match(indexHtml, /id="whatsappShareBtn"/);
  assert.match(indexHtml, /icons\/qr-code\.svg/);
});

test('qrModal conforms to WAI-ARIA dialog accessibility pattern and touch target guidelines', () => {
  assert.match(indexHtml, /id="qrShareBtn"[^>]*aria-haspopup="dialog"/);
  assert.match(indexHtml, /id="qrShareBtn"[^>]*aria-controls="qrModal"/);
  assert.match(indexHtml, /id="qrShareBtn"[^>]*aria-expanded="false"/);
  assert.match(indexHtml, /\.modal-close\s*\{[^}]*min-height:\s*44px/);
  assert.match(indexHtml, /\.modal-close\s*\{[^}]*min-width:\s*44px/);
  assert.match(indexHtml, /\.modal-close:focus-visible/);
  assert.match(indexHtml, /function openQrModal\(\)/);
  assert.match(indexHtml, /function closeQrModal\(\)/);
  assert.match(indexHtml, /openQrModal[\s\S]*?qrCloseBtn[\s\S]*?focus\(\)/);
  assert.match(indexHtml, /closeQrModal[\s\S]*?qrShareBtn[\s\S]*?focus\(\)/);
  assert.match(indexHtml, /e\.key\s*===\s*'Escape'/);
});

test('QR import has an associated label', () => {
  assert.match(indexHtml, /<label\b[^>]*for="qrImportInput"[^>]*>[^<\s][^<]*<\/label>/);
});

test('teacher note feedback is announced', () => {
  assert.match(indexHtml, /id="noteMsg"[^>]*role="status"/);
});

test('QR mode buttons expose the active pane initially and after switching', () => {
  const nodes = {};
  for (const mode of ['App', 'Export', 'Import']) {
    const id = 'qrMode' + mode;
    const tag = indexHtml.match(new RegExp('<button[^>]*id="' + id + '"[^>]*>'))[0];
    assert.ok(tag.includes('aria-pressed="' + (mode === 'App') + '"'), id);
    nodes[id] = { classList: { toggle() {} }, setAttribute(key, value) { this[key] = value; } };
  }
  const source = indexHtml.match(/function switchQrMode\(mode\)[\s\S]*?\n}/)[0];
  require('node:vm').runInNewContext(source + "\nswitchQrMode('export')", { $: id => nodes[id] });
  for (const [id, button] of Object.entries(nodes)) {
    assert.equal(button['aria-pressed'], String(id === 'qrModeExport'));
  }
});

test('QR Tab and Shift+Tab wrap within the visible pane', () => {
  const document = {};
  function control(visible) {
    return { getClientRects: () => visible ? [{}] : [], focus() { document.activeElement = this; } };
  }
  const first = control(true), last = control(true), hiddenImport = control(false);
  const modal = {
    querySelectorAll: () => [first, last, hiddenImport],
    addEventListener(type, handler) { this[type] = handler; }
  };
  const source = indexHtml.match(/\$\('qrModal'\)\.addEventListener\('keydown'[\s\S]*?\n  }\);/)[0];
  require('node:vm').runInNewContext(source, { $: () => modal, document });
  for (const shiftKey of [true, false]) {
    document.activeElement = shiftKey ? first : last;
    let prevented = false;
    modal.keydown({ key: 'Tab', shiftKey, preventDefault() { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(document.activeElement, shiftKey ? last : first);
  }
});

test('qrModal provides offline progress export and import between devices in QR', () => {
  assert.match(indexHtml, /id="qrModeExport"/);
  assert.match(indexHtml, /id="qrModeImport"/);
  assert.match(indexHtml, /id="qrExportStudentBtn"/);
  assert.match(indexHtml, /id="qrExportRosterBtn"/);
  assert.match(indexHtml, /id="qrExportSvgBox"/);
  assert.match(indexHtml, /id="qrImportInput"/);
  assert.match(indexHtml, /id="qrImportSubmitBtn"/);
  assert.match(indexHtml, /src\/lib\/qrSync\.js/);
  assert.match(indexHtml, /function checkHashImport\(\)/);
});

test('teacher tab provides a printable RAMA failure-point diagnostic card', () => {
  assert.match(indexHtml, /id="ramaCard"/);
  assert.match(indexHtml, /id="ramaMake"/);
  assert.match(indexHtml, /id="ramaPrint"/);
  assert.match(indexHtml, /id="ramaSheet"/);
  assert.match(indexHtml, /print-rama/);
  assert.match(indexHtml, /src\/lib\/remediation\.js/);
});

test('teacher tab provides a printable flashcards and rhythm practice kit', () => {
  assert.match(indexHtml, /id="flashcardsCard"/);
  assert.match(indexHtml, /id="flashcardsMake"/);
  assert.match(indexHtml, /id="flashcardsPrint"/);
  assert.match(indexHtml, /id="flashcardsSheet"/);
  assert.match(indexHtml, /print-flashcards/);
  assert.match(indexHtml, /src\/lib\/flashcards\.js/);
});

test('playground includes singing number line with harmonic fraction bells', () => {
  assert.match(indexHtml, /id="singingLine"/);
  assert.match(indexHtml, /id="singingLabel"/);
  assert.match(indexHtml, /id="singingResult"/);
  assert.match(indexHtml, /updateSingingLine/);
  assert.match(indexHtml, /soundForTick/);
});

test('noteMetro triggers harmonic arpeggio streak rewards', () => {
  assert.match(indexHtml, /playHarmonicReward\(correct \? metroStreak \+ 1 : 0\)/);
});

test('playground includes interactive rhythm gameplay with progressive musical layers', () => {
  assert.match(indexHtml, /id="drumPadBtn"/);
  assert.match(indexHtml, /id="drumSnareBtn"/);
  assert.match(indexHtml, /id="drumHihatBtn"/);
  assert.match(indexHtml, /id="drumClapBtn"/);
  assert.match(indexHtml, /id="rhythmStageTag"/);
  assert.match(indexHtml, /id="bandStage"/);
  assert.match(indexHtml, /id="bandDrums"/);
  assert.match(indexHtml, /id="bandBass"/);
  assert.match(indexHtml, /id="bandChords"/);
  assert.match(indexHtml, /id="bandMelody"/);
  assert.match(indexHtml, /id="rhythmCursor"/);
  assert.match(indexHtml, /id="rhythmSpark"/);
  assert.match(indexHtml, /id="xyloStudio"/);
  assert.match(indexHtml, /id="xyloKeys"/);
  assert.match(indexHtml, /id="rhythmStartBtn"/);
  assert.match(indexHtml, /id="rhythmPatternNextBtn"/);
  assert.match(indexHtml, /src\/lib\/rhythmGame\.js/);
});

test('home provides interactive guided micro-lessons studio with manipulatives and stepper', () => {
  assert.match(indexHtml, /id="tab-lessons"/);
  assert.match(indexHtml, /data-tab="lessons"/);
  assert.match(indexHtml, /id="lessons"/);
  assert.match(indexHtml, /id="lessonsGrid"/);
  assert.match(indexHtml, /id="lessonsGradeFilter"/);
  assert.match(indexHtml, /id="activeLessonCard"/);
  assert.match(indexHtml, /id="lessonStepper"/);
  assert.match(indexHtml, /id="stepInteractiveBox"/);
  assert.match(indexHtml, /id="stepQuizBox"/);
  assert.match(indexHtml, /id="stepPracticeBtn"/);
  assert.match(indexHtml, /src\/lib\/interactiveLessons\.js/);
  assert.match(indexHtml, /src\/lib\/polyrhythm\.js/);
  assert.match(indexHtml, /src\/lib\/circleOfFifths\.js/);
  assert.match(indexHtml, /renderLessonsUI/);
  assert.match(indexHtml, /renderFractionBuilderUI/);
  assert.match(indexHtml, /renderMultExplorerUI/);
  assert.match(indexHtml, /renderTensBuilderUI/);
  assert.match(indexHtml, /renderLineExplorerUI/);
  assert.match(indexHtml, /renderDivExplorerUI/);
  assert.match(indexHtml, /renderEuclideanWheelUI/);
  assert.match(indexHtml, /renderEvenOddExplorerUI/);
  assert.match(indexHtml, /circleFifthsExplorer/);
  assert.match(indexHtml, /id="stepSpeakBtn"/);
  assert.match(indexHtml, /pulse-hint/);
});
test('lesson steps offer Hebrew read-aloud and an idle pulse hint', () => {
  assert.match(indexHtml, /id="stepSpeakBtn"/);
  assert.match(indexHtml, /aria-label="הקראת השלב בקול"/);
  assert.match(indexHtml, /he-IL/);
  assert.match(indexHtml, /\.pulse-hint\{/);
  assert.match(indexHtml, /prefers-reduced-motion:reduce\)\{\.pulse-hint\{animation:none\}/);
  // ההקראה והרמז החזותי נעצרים ביציאה מהשיעור
  assert.match(indexHtml, /cancelStepSpeech\(\);\s*\n\s*clearStepPulseHint\(\);/);
});

test('division lesson exposes an equal-groups rhythm explorer', () => {
  assert.match(indexHtml, /renderDivExplorerUI/);
  assert.match(indexHtml, /id="divTotBtns"/);
  assert.match(indexHtml, /id="divGrpBtns"/);
  assert.match(indexHtml, /playGroupedBeats/);
  assert.match(indexHtml, /\{ id: 'ג', label: 'כיתה ג׳' \}/);
});

test('activateHomeTab isolates lifecycle: pauses rhythm game and cancels live speech/activities on tab switch', () => {
  assert.match(indexHtml, /btn\.dataset\.tab!=='playground'&&typeof rgActive!=='undefined'&&rgActive/);
  assert.match(indexHtml, /btn\.dataset\.tab!=='lessons'/);
  assert.match(indexHtml, /btn\.dataset\.tab!=='classMode'/);
  assert.match(indexHtml, /btn\.dataset\.tab!=='beatMode'/);
});

test('whoBar and teacherNote support Enter key submission', () => {
  assert.match(indexHtml, /\$\('studentName'\)\.onkeydown=e=>\{if\(e\.key==='Enter'\)saveWhoFromForm\(\)\}/);
  assert.match(indexHtml, /\$\('classCode'\)\.onkeydown=e=>\{if\(e\.key==='Enter'\)saveWhoFromForm\(\)\}/);
  assert.match(indexHtml, /\$\('teacherNote'\)\.onkeydown=e=>\{if\(e\.key==='Enter'\)saveTeacherNote\(\)\}/);
});

test('classChoices and beatChoices use accessible WAI-ARIA group semantics and autofocus choices', () => {
  assert.match(indexHtml, /id="classChoices"[^>]*(?:role="group"[^>]*)?aria-label="אפשרויות תשובה"/);
  assert.match(indexHtml, /id="beatChoices"[^>]*(?:role="group"[^>]*)?aria-label="אפשרויות תשובה"/);
  assert.match(indexHtml, /nextClassQuestion[\s\S]*?firstChoice\.focus\(\)/);
  assert.match(indexHtml, /nextBeatQuestion[\s\S]*?firstBeatChoice\.focus\(\)/);
});

test('quiz and remediation advance focus to next button upon checking answers', () => {
  assert.match(indexHtml, /function check\(\)[\s\S]*?\('next'\)\.focus\(\)/);
  assert.match(indexHtml, /function rmCheck\(\)[\s\S]*?\('rmNext'\)\.focus\(\)/);
  assert.match(indexHtml, /function rpCheck\(\)[\s\S]*?\('rmPlanNext'\)\.focus\(\)/);
});

test('index.html provides reciprocal footer navigation and focus-visible styling', () => {
  assert.match(indexHtml, /<footer class="no-print">[\s\S]*href="curriculum\.html"[\s\S]*כיסוי תוכנית[\s\S]*<\/footer>/);
  assert.match(indexHtml, /<footer class="no-print">[\s\S]*href="offer\.html"[\s\S]*ניסוי כיתתי[\s\S]*<\/footer>/);
  assert.match(indexHtml, /<footer class="no-print">[\s\S]*href="landing\.html"[\s\S]*אודות[\s\S]*<\/footer>/);
  assert.match(indexHtml, /<footer class="no-print">[\s\S]*href="frequency\.html"[\s\S]*מעבדת תדרים[\s\S]*<\/footer>/);
  assert.match(indexHtml, /footer a:focus-visible\{outline:3px solid var\(--purple\);outline-offset:2px\}/);
  assert.ok(indexHtml.includes("item.widget==='g1'"), 'renderWidget wires g1');
  assert.ok(indexHtml.includes('bindGrade1(host, item.g1)'), 'renderWidget calls bindGrade1');
});


