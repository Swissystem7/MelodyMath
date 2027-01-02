'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const cur = require('../src/lib/curriculum');
const g6 = require('../src/lib/curriculum/grade6');
const banks = require('../src/lib/banks');

const rootDir = path.join(__dirname, '..');
const allBankItems = cur.grades().flatMap((g) => banks.itemsForGrade(g));

test('explorerCatalog exposes all 155 official standards across grades א–ו with bank items and in standalone fallback', () => {
  const fromBank = cur.explorerCatalog({ items: allBankItems });
  // 155 (not the original 152): master added a loops-patterns row to each of grades ב, ג, ד after this PR was written; counts recomputed from the data, 2027-01-02.
  assert.equal(fromBank.length, 155);
  const byGrade = {};
  for (const e of fromBank) {
    byGrade[e.grade] = (byGrade[e.grade] || 0) + 1;
    assert.ok(e.topicId, 'missing topicId for ' + e.standard);
    assert.equal(e.verified, true, 'unverified entry ' + e.standard);
    assert.ok(e.exerciseCount > 0, 'no exercises for ' + e.standard);
    assert.ok(e.musicalWorld && e.musicalWorld.nameHe, 'missing musicalWorld for ' + e.standard);
    assert.ok(e.target && e.target.indexHref.includes('topic=' + e.topicId));
  }
  assert.deepEqual(byGrade, { א: 30, ב: 30, ג: 23, ד: 22, ה: 21, ו: 29 });

  const standalone = cur.explorerCatalog({});
  assert.equal(standalone.length, 155);
});

test('explorerCatalog row mode returns all 62 official curriculum rows across grades א–ו', () => {
  const rows = cur.explorerCatalog({ items: allBankItems, mode: 'rows' });
  assert.equal(rows.length, 62);
  assert.equal(rows.filter((r) => r.grade === 'ו').length, 9);
  for (const r of rows) {
    assert.ok(typeof r.topicId === 'string' && r.topicId.length > 0); // ids are mm-cur-N or semantic (g2-loops-patterns)
    assert.ok(r.musicalWorld && r.musicalWorld.icon && r.musicalWorld.nameHe);
  }
});

test('grade6.js exposes musical worlds for every grade ו׳ topic and standard, wired into curriculum.js', () => {
  assert.equal(Object.keys(g6.MUSIC_WORLDS).length, 9);
  for (const row of g6.rows) {
    const mw = g6.musicWorldForTopic(row.topic);
    assert.ok(mw && mw.id && mw.nameHe && mw.icon && mw.modelHe, row.topic);
    const viaCur = cur.musicalWorldForTopic({ grade: 'ו', strand: row.strand, topic: row.topic });
    assert.equal(viaCur.id, mw.id);
  }
  const byStd = g6.musicWorldForStandard('G6_BOX_VOL');
  assert.equal(byStd.id, 'g6-loop-stack');
  assert.equal(byStd.primaryWay, 'cubeLayerGroups');
  assert.ok(byStd.wayNoteHe && byStd.wayNoteHe.includes('נפח'));
});

test('buildCurriculumExplorer filters accurately by grade, mathematical strand, and Hebrew search query', () => {
  const grade6Only = cur.buildCurriculumExplorer({ items: allBankItems, grade: 'ו' });
  assert.equal(grade6Only.entries.length, 29);
  assert.ok(grade6Only.entries.every((e) => e.grade === 'ו'));

  const fractionsOnly = cur.buildCurriculumExplorer({ items: allBankItems, strand: 'fractions' });
  assert.ok(fractionsOnly.entries.length >= 10);
  assert.ok(fractionsOnly.entries.every((e) => e.strand === 'fractions'));

  const grade5Fractions = cur.buildCurriculumExplorer({ items: allBankItems, grade: 'ה', strand: 'fractions' });
  assert.ok(grade5Fractions.entries.length >= 4);
  assert.ok(grade5Fractions.entries.every((e) => e.grade === 'ה' && e.strand === 'fractions'));

  const byMusicalWorld = cur.buildCurriculumExplorer({ items: allBankItems, query: 'LoopStack' });
  assert.ok(byMusicalWorld.entries.length >= 1);
  assert.ok(byMusicalWorld.entries.every((e) => e.grade === 'ו' && e.strand === 'measure'));
});

test('computeExplorerMastery calculates mastery percentages, progress statuses, and grade/strand summaries from history', () => {
  const sampleItems = banks.itemsForGrade('ו');
  const volItem = sampleItems.find((it) => it.standard === banks.ST.G6_BOX_VOL);
  const pctItem = sampleItems.find((it) => it.standard === banks.ST.G6_PCT_CHANGE);
  assert.ok(volItem && pctItem);

  const history = [
    { id: volItem.id, correct: true },
    { id: volItem.id, correct: true },
    { id: pctItem.id, correct: true },
    { id: pctItem.id, correct: false },
  ];

  const explorer = cur.buildCurriculumExplorer({ items: allBankItems, history });
  const volEntry = explorer.allEntries.find((e) => e.grade === 'ו' && e.standard === banks.ST.G6_BOX_VOL);
  const pctEntry = explorer.allEntries.find((e) => e.grade === 'ו' && e.standard === banks.ST.G6_PCT_CHANGE);
  const untouched = explorer.allEntries.find((e) => e.grade === 'א');

  assert.equal(volEntry.attempts, 2);
  assert.equal(volEntry.correct, 2);
  assert.equal(volEntry.masteryPct, 100);
  assert.equal(volEntry.progressStatus, 'mastered');
  assert.equal(volEntry.progressStatusHe, 'שליטה');

  assert.equal(pctEntry.attempts, 2);
  assert.equal(pctEntry.correct, 1);
  assert.equal(pctEntry.masteryPct, 50);
  assert.equal(pctEntry.progressStatus, 'in_progress');
  assert.equal(pctEntry.progressStatusHe, 'בתהליך');

  assert.equal(untouched.attempts, 0);
  assert.equal(untouched.masteryPct, 0);
  assert.equal(untouched.progressStatus, 'not_started');
  assert.equal(untouched.progressStatusHe, 'טרם התחיל');

  assert.equal(explorer.summary.total, 155);
  assert.equal(explorer.summary.mastered, 1);
  assert.equal(explorer.summary.inProgress, 1);
  assert.equal(explorer.summary.notStarted, 153);
  assert.equal(explorer.summary.byGrade['ו'].mastered, 1);
  assert.equal(explorer.summary.byStrand.measure.mastered, 1);
});

test('buildCurriculumExplorer filters by progressStatus (mastered, in_progress, not_started)', () => {
  const g1Item = banks.itemsForGrade('א')[0];
  const g2Item = banks.itemsForGrade('ב')[0];
  const history = [
    { id: g1Item.id, correct: true },
    { id: g1Item.id, correct: true },
    { id: g2Item.id, correct: false },
  ];

  const mastered = cur.buildCurriculumExplorer({ items: allBankItems, history, progressStatus: 'mastered' });
  const inProgress = cur.buildCurriculumExplorer({ items: allBankItems, history, progressStatus: 'in_progress' });
  const notStarted = cur.buildCurriculumExplorer({ items: allBankItems, history, progressStatus: 'not_started' });

  assert.equal(mastered.entries.length, 1);
  assert.equal(mastered.entries[0].standard, g1Item.standard);
  assert.equal(inProgress.entries.length, 1);
  assert.equal(inProgress.entries[0].standard, g2Item.standard);
  assert.equal(notStarted.entries.length, 153);
});

test('topicExerciseTarget builds direct navigation links to index.html and pilot for every topic', () => {
  const entries = cur.explorerCatalog({ items: allBankItems });
  for (const e of entries) {
    const t = cur.topicExerciseTarget(e);
    assert.equal(t.topicId, e.topicId);
    assert.match(t.indexHref, /^index\.html\?topic=[^&]+/);
    assert.ok(t.indexHref.includes('standard=' + encodeURIComponent(e.standard)));
    assert.equal(t.pilotHref, '#topic/' + encodeURIComponent(e.topicId));
    assert.ok(t.musicalWorld && t.musicalWorld.nameHe);
  }
});

test('computeExplorerMastery handles malformed history and topicId-only records safely', () => {
  const entries = cur.explorerCatalog({ items: allBankItems });
  const g3Row = cur.rowsForGrade('ג')[0];
  const history = [
    null,
    undefined,
    'bad',
    { topicId: g3Row.topicId, isCorrect: true },
    { topicId: g3Row.topicId, isCorrect: true },
  ];
  const out = cur.computeExplorerMastery(entries, history, allBankItems);
  const matched = out.filter((e) => e.topicId === g3Row.topicId);
  assert.ok(matched.length >= 1);
  assert.ok(matched.every((e) => e.masteryPct === 100 && e.progressStatus === 'mastered'));
});

test('index.html mounts the interactive curriculum mastery explorer and wires startTopicPractice with standard filtering', () => {
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.ok(html.includes('id="curriculumExplorerCard"'));
  assert.ok(html.includes('id="ceGradeFilter"'));
  assert.ok(html.includes('id="ceStrandFilter"'));
  assert.ok(html.includes('id="ceStatusFilter"'));
  assert.ok(html.includes('id="ceSearch"'));
  assert.ok(html.includes('id="ceList"'));
  assert.ok(html.includes('function renderCurriculumExplorer()'));
  assert.ok(html.includes('function startTopicPractice(id,skill){'));

  const fnStart = html.indexOf('function startTopicPractice(id,skill){');
  const fnEnd = html.indexOf('\n}\ntry{const q=new URLSearchParams', fnStart);
  assert.ok(fnStart > 0 && fnEnd > fnStart);
  const fnSrc = html.slice(fnStart, fnEnd + 2);

  let rendered = false;
  let savedGrade = null;
  const ctx = {
    topicById: cur.topicById,
    isGrade: (g) => cur.grades().includes(g),
    itemsForTopic: cur.itemsForTopic,
    itemsForGrade: banks.itemsForGrade,
    rmHe: (k) => k,
    saveGrade: (g) => { savedGrade = g; },
    show: () => {},
    $: () => null,
    rpRender: () => { rendered = true; },
    rmPlanTopic: null,
    rmVarietySeed: 0,
    rmPlan: [],
    rpStep: 0,
    rpItem: 0,
  };
  vm.createContext(ctx);
  vm.runInContext(fnSrc, ctx);

  const volRow = cur.rowsForGrade('ו').find((r) => r.topic === 'נפח');
  const ok = ctx.startTopicPractice(volRow.topicId, 'measurement', banks.ST.G6_BOX_VOL);
  assert.equal(ok, true);
  assert.equal(rendered, true);
  assert.equal(savedGrade, 'ו');
  assert.equal(ctx.rmPlanTopic, volRow.topicId);
  assert.ok(ctx.rmPlan.length >= 1);
  assert.ok(ctx.rmPlan[0].items.every((it) => it.standard === banks.ST.G6_BOX_VOL));
});

test('pilot/js/app.js renders the interactive curriculum mastery explorer for both student and teacher views with filtering', () => {
  const appSrc = fs.readFileSync(path.join(rootDir, 'pilot/js/app.js'), 'utf8');
  assert.ok(appSrc.includes('function curriculumExplorerCard(role)'));
  assert.ok(appSrc.includes('data-testid="curriculum-explorer"'));
  assert.ok(appSrc.includes('data-testid="explorer-filter-grade"'));
  assert.ok(appSrc.includes('data-testid="explorer-filter-strand"'));
  assert.ok(appSrc.includes('data-testid="explorer-filter-status"'));
  assert.ok(appSrc.includes('data-testid="explorer-mastery-pct"'));
  assert.ok(appSrc.includes('data-testid="explorer-exercise-link"'));
  assert.ok(appSrc.includes("curriculumExplorerCard('student')"));
  assert.ok(appSrc.includes("curriculumExplorerCard('teacher')"));
  assert.ok(appSrc.includes("if (act === 'filter-explorer') return handleActionFilterExplorer();"));
  assert.ok(appSrc.includes("if (act === 'reset-explorer-filter') return handleActionResetExplorerFilter();"));

  // Boot pilot/js/app.js in a minimal DOM sandbox to verify live rendering and filtering
  let renderedHtml = '';
  const rootEl = {
    className: '',
    firstChild: null,
    attributes: {},
    setAttribute(k, v) { this.attributes[k] = v; },
    removeChild() { this.firstChild = null; },
    insertAdjacentHTML(_pos, h) { renderedHtml = h; },
    addEventListener() {},
    querySelector() { return null; },
  };
  const fakeUnit = {
    id: 'u1',
    title: 'יחידת הדגמה',
    grades: 'א׳',
    questions: [{ id: 'q1', topic: 't1', prompt: '1+1', answer: 2 }],
  };
  const ctx = {
    console,
    Date,
    URLSearchParams,
    encodeURIComponent,
    MM_GRADE6: g6,
    teacherAssignmentsRenderer: () => '',
    MM_PILOT_SEED: {
      accounts: [
        { id: 't1', role: 'teacher', username: 't', password: 'p', displayName: 'המורה דנה' },
        { id: 's1', role: 'student', username: 's', password: 'p', displayName: 'נועה', grade: 'א׳' },
      ],
    },
    MMPilotUnit: {
      UNIT: fakeUnit,
      TOPICS: { t1: { name: 'ספירה' } },
      GAP_THRESHOLD: 0.7,
      CURRICULUM: { t1: ['mm-cur-0'] },
      topicsOf: () => [{ id: 't1', name: 'ספירה' }],
      topicReport: () => [],
      gaps: () => [],
      stars: () => 0,
      hintText: () => '',
      questionText: () => '1+1',
    },
    MMPilotCoverage: {
      allUnits: () => [fakeUnit],
      map: () => ({
        total: 1,
        covered: 1,
        rows: [{ id: 'mm-cur-0', grade: 'א', topic: 'ספירה', status: 'covered', units: [{ id: 'u1', title: 'יחידת הדגמה', questions: ['q1'] }] }],
      }),
      currOf: () => ['mm-cur-0'],
    },
    MMPilotStore: {
      create: () => ({
        session: () => ({ accountId: 't1' }),
        progress: () => ({ results: { q1: { correct: true, firstTry: true } }, index: 1 }),
        assignmentsFor: () => [],
        assignments: () => [],
        classSize: () => 20,
        controlMode: () => false,
      }),
    },
    document: {
      getElementById: (id) => (id === 'mm-app' ? rootEl : null),
      addEventListener() {},
      documentElement: { setAttribute() {} },
    },
  };
  Object.assign(ctx, cur);
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(appSrc, ctx);

  assert.ok(ctx.MMPilotApp && typeof ctx.MMPilotApp.curriculumExplorerCard === 'function');
  assert.ok(renderedHtml.includes('data-testid="curriculum-explorer"'));
  assert.ok(renderedHtml.includes('data-total="155"'));

  ctx.MMPilotApp.pilotExplorerFilters.grade = 'ו';
  ctx.MMPilotApp.pilotExplorerFilters.strand = 'measure';
  const filteredCard = ctx.MMPilotApp.curriculumExplorerCard('teacher');
  assert.ok(filteredCard.includes('data-filtered="2"'));
  assert.ok(filteredCard.includes('שכבות הלופ והנפח'));
  assert.ok(filteredCard.includes('../index.html?topic='));
});
