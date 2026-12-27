// MelodyMath — Welcome Hero and Quick Start flow tests
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('welcomeHero provides intro: what it is, who it is for, and one start button', () => {
  assert.ok(indexHtml.includes('id="welcomeHero"'));
  assert.match(indexHtml, /מה זה MelodyMath/);
  assert.match(indexHtml, /למי זה מתאים/);
  assert.ok(indexHtml.includes('id="qsStartBtn"'));
  assert.match(indexHtml, /מתחילים עכשיו/);
});

test('quick start flow offers 2 simple steps: grade and instrument before launching first exercise', () => {
  assert.ok(indexHtml.includes('id="qsGradeStep"'));
  assert.ok(indexHtml.includes('id="qsInstStep"'));
  assert.ok(indexHtml.includes('id="qsLaunchBtn"'));
  assert.match(indexHtml, /שלב 1 מתוך 2: באיזו כיתה נתרגל היום\?/);
  assert.match(indexHtml, /שלב 2 מתוך 2: באיזה כלי נגינה ננגן\?/);
  assert.match(indexHtml, /קדימה, לתרגיל הראשון!/);
});

test('familyJamCard is placed on the home screen under practice', () => {
  assert.ok(indexHtml.includes('id="familyJamCard"'));
  const remStart = indexHtml.indexOf('id="remediation"');
  const remOpen = indexHtml.lastIndexOf('<', remStart);
  let depth = 0, remEnd = remOpen;
  const remTag = /<\/?(section)\b/gi;
  remTag.lastIndex = remOpen;
  let m = remTag.exec(indexHtml);
  while (m) {
    if (m[0][1] === '/') depth -= 1;
    else depth += 1;
    if (m.index >= remOpen && depth === 0) { remEnd = remTag.lastIndex; break; }
    m = remTag.exec(indexHtml);
  }
  const remSection = indexHtml.slice(remStart, remEnd);
  assert.ok(remSection.includes('id="familyJamCard"'));
  assert.ok(remSection.indexOf('id="familyJamCard"') > remSection.indexOf('id="rmStart"'));
});

test('exactly 6 static grade buttons inside #qsGradePills each with aria-label "כיתה X׳" for א..ו', () => {
  const pillsStart = indexHtml.indexOf('id="qsGradePills"');
  assert.ok(pillsStart !== -1, '#qsGradePills must exist');
  const pillsEnd = indexHtml.indexOf('</div>', pillsStart);
  const pillsBlock = indexHtml.slice(pillsStart, pillsEnd);
  const buttonMatches = [...pillsBlock.matchAll(/<button\b[^>]*>(.*?)<\/button>/g)];
  assert.equal(buttonMatches.length, 6, 'must contain exactly 6 static buttons');

  const grades = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];
  grades.forEach((g) => {
    const btn = buttonMatches.find((m) => m[0].includes(`data-qs-grade="${g}"`));
    assert.ok(btn, `button for grade ${g} exists`);
    assert.match(btn[0], new RegExp(`aria-label="כיתה ${g}׳"`));
    assert.equal(btn[1].trim(), `כיתה ${g}׳`);
  });
});

test('the 48px min-height/min-width CSS rule exists for #qsGradePills buttons', () => {
  assert.match(indexHtml, /#qsGradePills\s+button\s*\{[^}]*min-height:\s*48px/);
  assert.match(indexHtml, /#qsGradePills\s+button\s*\{[^}]*min-width:\s*48px/);
});

test('the teacher link with text כניסת מורה / לוח כיתה exists exactly once and id="welcomeHero" appears exactly once', () => {
  const heroMatches = indexHtml.match(/id="welcomeHero"/g) ?? [];
  assert.equal(heroMatches.length, 1, 'id="welcomeHero" appears exactly once');

  const teacherMatches = indexHtml.match(/כניסת מורה \/ לוח כיתה/g) ?? [];
  assert.equal(teacherMatches.length, 1, 'text כניסת מורה / לוח כיתה exists exactly once');

  assert.ok(indexHtml.includes('id="qsTeacherLink"'));
  const heroSection = indexHtml.slice(
    indexHtml.indexOf('id="welcomeHero"'),
    indexHtml.indexOf('id="rmStart"'),
  );
  assert.ok(heroSection.includes('id="qsTeacherLink"'));
  assert.ok(heroSection.includes('כניסת מורה / לוח כיתה'));
});

test('drawGrades no longer calls createElement for grade buttons', () => {
  const drawGradesSrc = indexHtml.slice(
    indexHtml.indexOf('function drawGrades()'),
    indexHtml.indexOf('function drawInsts()'),
  );
  assert.ok(drawGradesSrc.length > 0, 'drawGrades function exists');
  assert.doesNotMatch(drawGradesSrc, /createElement/);
  assert.match(drawGradesSrc, /classList\.toggle\(['"]active['"]/);
  assert.match(drawGradesSrc, /aria-pressed/);
});

test('qsTeacherLink opens #adultGate above #remediation, scrolls it into view, and handles #tab-teacherReport hash', () => {
  const vm = require('node:vm');
  // #adultGate sits before #remediation so opening it never renders 5000px below the fold.
  const gatePos = indexHtml.indexOf('id="adultGate"');
  const remPos = indexHtml.indexOf('id="remediation"');
  assert.ok(gatePos !== -1 && remPos !== -1, '#adultGate and #remediation exist');
  assert.ok(gatePos < remPos, '#adultGate appears before #remediation in DOM order');

  // openAdultGate calls scrollIntoView synchronously so touch/mobile browsers show the gate.
  const openGateLine = indexHtml.match(/^function openAdultGate\(.*$/m);
  assert.ok(openGateLine, 'openAdultGate found');
  assert.match(openGateLine[0], /scrollIntoView/);

  // Execute initWelcomeHero() in a minimal DOM harness to verify click + hash navigation.
  const initStart = indexHtml.indexOf('function initWelcomeHero(){');
  const initEnd = indexHtml.indexOf('\ninitWelcomeHero();', initStart);
  assert.ok(initStart !== -1 && initEnd !== -1, 'initWelcomeHero block found');
  const initSrc = indexHtml.slice(initStart, initEnd);

  let teacherTabClicks = 0;
  let prevented = false;
  const listeners = {};
  const els = {
    qsStartBtn: {},
    qsSteps: { classList: { add() {}, remove() {} } },
    qsIntro: { classList: { add() {}, remove() {} } },
    qsGradePills: { querySelectorAll: () => [] },
    qsInstPills: { replaceChildren() {}, appendChild() {} },
    qsInstStep: { classList: { remove() {} } },
    qsLaunchBtn: { classList: { remove() {} } },
    qsCancelBtn: {},
    qsTeacherLink: {},
    'tab-teacherReport': { click() { teacherTabClicks += 1; } },
  };
  const win = {
    location: { hash: '' },
    addEventListener(ev, fn) { listeners[ev] = fn; },
  };
  const ctx = {
    $: id => els[id] || null,
    selectedGrade: 'א',
    document: { createElement: () => ({ setAttribute() {}, className: '', textContent: '' }) },
    window: win,
  };
  vm.createContext(ctx);
  vm.runInContext(`${initSrc}\ninitWelcomeHero();`, ctx);

  // 1. Clicking #qsTeacherLink prevents default and clicks #tab-teacherReport.
  assert.equal(typeof els.qsTeacherLink.onclick, 'function');
  els.qsTeacherLink.onclick({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(teacherTabClicks, 1);

  // 2. Navigating via hashchange to #tab-teacherReport also opens the teacher tab.
  assert.equal(typeof listeners.hashchange, 'function');
  win.location.hash = '#tab-teacherReport';
  listeners.hashchange();
  assert.equal(teacherTabClicks, 2);

  // 3. Initial load with #tab-teacherReport hash opens the teacher tab immediately.
  teacherTabClicks = 0;
  vm.runInContext('initWelcomeHero();', ctx);
  assert.equal(teacherTabClicks, 1);
});

test('every instrument the opening screen offers is a real one, so the choice is kept', () => {
  const { instrumentById } = require('../src/lib/instruments.js');
  const list = indexHtml.match(/const insts=\[(.*?)\];/);
  assert.ok(list, 'the instrument list of the opening screen');
  const ids = [...list[1].matchAll(/id:'([^']+)'/g)].map((m) => m[1]);
  assert.equal(ids.length, 5);
  for (const id of ids) assert.ok(instrumentById(id), id + ' is not in instruments.js: the tap would be dropped');
});

test('the exercise plays the instrument the child chose, not the one the exercise came with', () => {
  assert.match(indexHtml, /extractNumberPlan\(item,\{instrument:typeof MM_MY_INSTRUMENT!=='undefined'\?MM_MY_INSTRUMENT\.instrumentFor\(item\.instrument\)/);
  assert.match(indexHtml, /mount\(el,it,\{[^}]*instrument:typeof MM_MY_INSTRUMENT!=='undefined'\?MM_MY_INSTRUMENT\.instrumentFor\(it&&it\.instrument\)/);
});
