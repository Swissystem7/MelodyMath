const test = require('node:test');
const assert = require('node:assert/strict');

const K = require('../pilot/js/checks.js');
const S = require('../pilot/js/score.js');
const X = require('../pilot/js/units.js');

const CORE_UNITS = ['music-1', 'times-1', 'frac-4', 'place-1'];
const DAY_MS = 24 * 60 * 60 * 1000;

test('extended checks exist for all four central units with 6-8 parallel items', () => {
  assert.ok(Array.isArray(K.EXTENDED_UNITS), 'EXTENDED_UNITS is an array');
  assert.deepEqual([...K.EXTENDED_UNITS].sort(), [...CORE_UNITS].sort(), 'central units match');

  for (const unitId of CORE_UNITS) {
    const pre = K.checkForExtended(unitId, 'pre');
    const post = K.checkForExtended(unitId, 'post');
    const later = K.checkForExtended(unitId, 'later');

    assert.ok(pre.length >= 6 && pre.length <= 8, `${unitId} pre check must have 6 to 8 items (got ${pre.length})`);
    assert.ok(post.length >= 6 && post.length <= 8, `${unitId} post check must have 6 to 8 items (got ${post.length})`);
    assert.equal(pre.length, post.length, `${unitId} pre and post have identical length`);
    assert.deepEqual(later, post, `${unitId} later check repeats post check items`);

    const allIds = [...pre, ...post].map((it) => it.id);
    const idSet = new Set(allIds);
    assert.equal(idSet.size, allIds.length, `${unitId} item IDs must be globally unique within unit`);
  }
});

test('extended checks parallel forms have identical skills and non-leaking, non-repeating questions', () => {
  for (const unitId of CORE_UNITS) {
    const pre = K.checkFor(unitId, 'pre', { extended: true });
    const post = K.checkFor(unitId, 'post', { extended: true });

    assert.equal(pre.length, post.length);

    for (let i = 0; i < pre.length; i++) {
      const preItem = pre[i];
      const postItem = post[i];

      assert.equal(
        postItem.skill,
        preItem.skill,
        `${unitId} item index ${i}: pre skill (${preItem.skill}) must match post skill (${postItem.skill})`
      );

      assert.notEqual(
        postItem.q,
        preItem.q,
        `${unitId} item index ${i}: post question must not repeat pre question text`
      );

      const leakPattern = (num) => new RegExp(`(^|[^0-9/,.])` + String(num) + `(?![0-9/]|[.,][0-9])`);
      assert.ok(
        !leakPattern(preItem.answer).test(preItem.q.replace('?', '')),
        `${unitId} pre question "${preItem.q}" leaks answer ${preItem.answer}`
      );
      assert.ok(
        !leakPattern(postItem.answer).test(postItem.q.replace('?', '')),
        `${unitId} post question "${postItem.q}" leaks answer ${postItem.answer}`
      );
    }
  }
});

test('extended check items have mathematically correct answers and valid integer results', () => {
  for (const unitId of CORE_UNITS) {
    const pre = K.checkForExtended(unitId, 'pre');
    const post = K.checkForExtended(unitId, 'post');

    for (const item of [...pre, ...post]) {
      assert.ok(Number.isInteger(item.answer), `${item.id} answer must be an integer: ${item.answer}`);
      assert.ok(K.isRight(item, String(item.answer)), `${item.id} isRight must accept answer as string`);
      assert.ok(K.isRight(item, item.answer), `${item.id} isRight must accept answer as number`);
      assert.ok(K.isRight(item, ` ${item.answer} `), `${item.id} isRight must accept padded answer`);
      assert.equal(K.isRight(item, String(item.answer + 1)), false, `${item.id} isRight must reject wrong answer`);
      assert.equal(K.isRight(item, ''), false, `${item.id} isRight must reject empty answer`);

      // Verify simple addition/multiplication arithmetic expressions
      const addMatch = item.q.match(/^(\d+)\s*\+\s*(\d+)\s*=\s*\?$/);
      if (addMatch) {
        assert.equal(Number(addMatch[1]) + Number(addMatch[2]), item.answer, `${item.id} add mismatch`);
      }
      const subMatch = item.q.match(/^(\d+)\s*[−-]\s*(\d+)\s*=\s*\?$/);
      if (subMatch) {
        assert.equal(Number(subMatch[1]) - Number(subMatch[2]), item.answer, `${item.id} sub mismatch`);
      }
      const multMatch = item.q.match(/^(\d+)\s*×\s*(\d+)\s*=\s*\?$/);
      if (multMatch) {
        assert.equal(Number(multMatch[1]) * Number(multMatch[2]), item.answer, `${item.id} mult mismatch`);
      }
    }
  }
});

test('scoring extended checks handles 0% to 100% scores and correct total count', () => {
  const unitId = 'times-1';
  const preItems = K.checkForExtended(unitId, 'pre');
  assert.equal(preItems.length, 8);

  // Score 0 / 8
  const res0 = K.scoreExtended(unitId, 'pre', {});
  assert.equal(res0.score, 0);
  assert.equal(res0.total, 8);

  // Score 4 / 8 (50%)
  const answersHalf = {};
  for (let i = 0; i < 4; i++) {
    answersHalf[preItems[i].id] = String(preItems[i].answer);
  }
  const res4 = K.score(unitId, 'pre', answersHalf, { extended: true });
  assert.equal(res4.score, 4);
  assert.equal(res4.total, 8);
  assert.equal((res4.score / res4.total) * 100, 50);

  // Score 8 / 8 (100%)
  const answersFull = {};
  for (let i = 0; i < 8; i++) {
    answersFull[preItems[i].id] = String(preItems[i].answer);
  }
  const res8 = K.scoreExtended(unitId, 'pre', answersFull);
  assert.equal(res8.score, 8);
  assert.equal(res8.total, 8);
  assert.equal((res8.score / res8.total) * 100, 100);
});

test('computeRetentionTimeline correctly analyzes milestones, retention rate, and decay status for a single unit', () => {
  const baseTime = 1732000000000;
  const postTime = baseTime + 1 * DAY_MS;
  const laterTime = postTime + 7 * DAY_MS;

  // Case A: High retention (80%+)
  const recordHigh = {
    unitId: 'times-1',
    pre: { score: 2, total: 8, at: baseTime },
    post: { score: 8, total: 8, at: postTime },
    later: { score: 7, total: 8, at: laterTime }
  };
  const timelineHigh = S.computeRetentionTimeline(recordHigh, { now: laterTime });

  assert.equal(timelineHigh.unitId, 'times-1');
  assert.equal(timelineHigh.pre.pct, 25);
  assert.equal(timelineHigh.post.pct, 100);
  assert.equal(timelineHigh.later.pct, 87.5);
  assert.equal(timelineHigh.gain, 75);
  assert.equal(timelineHigh.retentionRate, 88);
  assert.equal(timelineHigh.status, 'completed_retained');
  assert.equal(timelineHigh.statusClass, 'badge-retained');

  // Case B: Partial retention (50% - 79%)
  const recordPartial = {
    unitId: 'frac-4',
    pre: { score: 2, total: 8, at: baseTime },
    post: { score: 8, total: 8, at: postTime },
    later: { score: 5, total: 8, at: laterTime }
  };
  const timelinePartial = S.computeRetentionTimeline(recordPartial, { now: laterTime });
  assert.equal(timelinePartial.status, 'completed_partial');
  assert.equal(timelinePartial.statusClass, 'badge-partial');

  // Case C: Decay / reinforcement required (< 50%)
  const recordDecay = {
    unitId: 'place-1',
    pre: { score: 2, total: 8, at: baseTime },
    post: { score: 8, total: 8, at: postTime },
    later: { score: 3, total: 8, at: laterTime }
  };
  const timelineDecay = S.computeRetentionTimeline(recordDecay, { now: laterTime });
  assert.equal(timelineDecay.status, 'completed_decay');
  assert.equal(timelineDecay.statusClass, 'badge-decay');
});

test('computeRetentionTimeline correctly identifies pending retention check and due status when 7+ days have elapsed', () => {
  const baseTime = 1732000000000;
  const postTime = baseTime + 1 * DAY_MS;

  // Case A: 3 days elapsed - in retention period
  const record3Days = {
    unitId: 'music-1',
    pre: { score: 3, total: 8, at: baseTime },
    post: { score: 7, total: 8, at: postTime },
    later: null
  };
  const timeline3Days = S.computeRetentionTimeline(record3Days, { now: postTime + 3 * DAY_MS });
  assert.equal(timeline3Days.status, 'in_progress');
  assert.equal(timeline3Days.daysElapsed, 3);
  assert.equal(timeline3Days.daysRemaining, 4);
  assert.equal(timeline3Days.statusClass, 'badge-pending');

  // Case B: 7 days elapsed - due for weekly retention check
  const timeline7Days = S.computeRetentionTimeline(record3Days, { now: postTime + 7 * DAY_MS });
  assert.equal(timeline7Days.status, 'due');
  assert.equal(timeline7Days.daysElapsed, 7);
  assert.equal(timeline7Days.daysRemaining, 0);
  assert.equal(timeline7Days.statusClass, 'badge-due');
});

test('computeRetentionTimeline aggregates cohort data and computes group retention metrics', () => {
  const cohortRows = [
    { student: 'תלמיד 1', unit: 'times-1', pre: { score: 2, total: 8 }, post: { score: 8, total: 8 }, later: { score: 7, total: 8 } },
    { student: 'תלמיד 2', unit: 'times-1', pre: { score: 3, total: 8 }, post: { score: 7, total: 8 }, later: { score: 6, total: 8 } },
    { student: 'תלמיד 3', unit: 'times-1', pre: { score: 1, total: 8 }, post: { score: 8, total: 8 }, later: { score: 8, total: 8 } }
  ];

  const cohortTimeline = S.computeRetentionTimeline(cohortRows, { unitId: 'times-1' });
  assert.equal(cohortTimeline.isCohort, true);
  assert.equal(cohortTimeline.n, 3);
  assert.equal(cohortTimeline.laterN, 3);
  assert.ok(cohortTimeline.pre.pct > 0);
  assert.ok(cohortTimeline.post.pct > cohortTimeline.pre.pct);
  assert.ok(cohortTimeline.retentionRate >= 80);
  assert.equal(cohortTimeline.status, 'completed_retained');

  // Cohort with partial retention (50% - 79%)
  const cohortPartialRows = [
    { student: 'תלמיד 1', unit: 'frac-4', pre: { score: 2, total: 8 }, post: { score: 8, total: 8 }, later: { score: 5, total: 8 } },
    { student: 'תלמיד 2', unit: 'frac-4', pre: { score: 2, total: 8 }, post: { score: 8, total: 8 }, later: { score: 5, total: 8 } }
  ];
  const cohortPartial = S.computeRetentionTimeline(cohortPartialRows, { unitId: 'frac-4' });
  assert.equal(cohortPartial.status, 'completed_partial');
  assert.equal(cohortPartial.statusClass, 'badge-partial');
  assert.ok(cohortPartial.statusLabel.includes('שימור בינוני'));

  // Cohort with decay (< 50%)
  const cohortDecayRows = [
    { student: 'תלמיד 1', unit: 'place-1', pre: { score: 2, total: 8 }, post: { score: 8, total: 8 }, later: { score: 2, total: 8 } },
    { student: 'תלמיד 2', unit: 'place-1', pre: { score: 2, total: 8 }, post: { score: 8, total: 8 }, later: { score: 2, total: 8 } }
  ];
  const cohortDecay = S.computeRetentionTimeline(cohortDecayRows, { unitId: 'place-1' });
  assert.equal(cohortDecay.status, 'completed_decay');
  assert.equal(cohortDecay.statusClass, 'badge-decay');
  assert.ok(cohortDecay.statusLabel.includes('דרוש חיזוק'));

  // Cohort waiting for retention check (post completed, no later tests yet)
  const cohortInProgressRows = [
    { student: 'תלמיד 1', unit: 'music-1', pre: { score: 3, total: 8 }, post: { score: 7, total: 8 } },
    { student: 'תלמיד 2', unit: 'music-1', pre: { score: 2, total: 8 }, post: { score: 8, total: 8 } }
  ];
  const cohortInProgress = S.computeRetentionTimeline(cohortInProgressRows, { unitId: 'music-1' });
  assert.equal(cohortInProgress.status, 'in_progress');
  assert.equal(cohortInProgress.statusClass, 'badge-due');
  assert.equal(cohortInProgress.statusLabel, 'ממתין למעקב שבועי');
});

test('renderRetentionTimeline produces accessible semantic HTML with track, nodes, and role="region"', () => {
  const record = {
    unitId: 'times-1',
    pre: { score: 3, total: 8, at: 1732000000000 },
    post: { score: 8, total: 8, at: 1732000000000 + 1 * DAY_MS },
    later: { score: 7, total: 8, at: 1732000000000 + 8 * DAY_MS }
  };

  const html = S.renderRetentionTimeline(record);

  assert.ok(html.includes('class="retention-timeline-container"'), 'has timeline container');
  assert.ok(html.includes('role="region"'), 'has accessible region role');
  assert.ok(html.includes('aria-label="ציר זמן שימור שבועי"'), 'has aria label');
  assert.ok(html.includes('data-testid="retention-timeline"'), 'has testid attribute');
  assert.ok(html.includes('data-unit="times-1"'), 'has unit attribute');
  assert.ok(html.includes('class="retention-timeline-track"'), 'has timeline track');
  assert.ok(html.includes('timeline-node-pre'), 'has pre node');
  assert.ok(html.includes('timeline-node-post'), 'has post node');
  assert.ok(html.includes('timeline-node-later'), 'has later node');
  assert.ok(html.includes('סיום יחידה'), 'has post milestone label');
  assert.ok(html.includes('מעקב שימור (7 ימים)'), 'has later milestone label');
  assert.ok(html.includes('אחוז שימור שבועי:'), 'has retention summary metric');

  // Cohort timeline rendering uses percentage-only format without score/total
  const cohortTimeline = S.computeRetentionTimeline([
    { student: 'תלמיד 1', unit: 'times-1', pre: { score: 2, total: 8 }, post: { score: 8, total: 8 } }
  ], { unitId: 'times-1' });
  const cohortHtml = S.renderRetentionTimeline(cohortTimeline);
  assert.ok(cohortHtml.includes('class="score-pct"'), 'renders score-pct for pct-only nodes');

  // Date formatting with invalid date falls back gracefully via catch block
  const invalidDateHtml = S.renderRetentionTimeline({
    status: 'in_progress',
    statusLabel: 'בבדיקה',
    post: { score: 7, total: 8, pct: 87.5, at: Symbol('invalid') }
  });
  assert.ok(invalidDateHtml.includes('timeline-node-post'), 'renders gracefully when date is invalid');
});

test('student retention alert detects when 7+ days have elapsed since unit completion and generates alert', () => {
  const now = 1732500000000;

  // Case 1: Unit completed 8 days ago, no later check -> alert triggered
  const studentDue = {
    post: { score: 8, total: 8, at: now - 8 * DAY_MS },
    later: null,
    unitId: 'times-1'
  };
  const alertDue = K.checkStudentRetentionAlert(studentDue, now);
  assert.equal(alertDue.hasAlert, true);
  assert.equal(alertDue.count, 1);
  assert.equal(alertDue.primaryUnit.unitId, 'times-1');
  assert.equal(alertDue.primaryUnit.elapsedDays, 8);
  assert.ok(alertDue.message.includes('חלפו 8 ימים'));

  // Also verify S.checkStudentRetentionAlert works equivalently
  const alertFromScore = S.checkStudentRetentionAlert(studentDue, now);
  assert.equal(alertFromScore.hasAlert, true);
  assert.equal(alertFromScore.count, 1);

  // Case 2: Unit completed 4 days ago -> no alert yet
  const studentRecent = {
    post: { score: 8, total: 8, at: now - 4 * DAY_MS },
    later: null,
    unitId: 'frac-4'
  };
  const alertRecent = K.checkStudentRetentionAlert(studentRecent, now);
  assert.equal(alertRecent.hasAlert, false);
  assert.equal(alertRecent.count, 0);

  // Case 3: Unit completed 10 days ago but retention check already taken -> no alert
  const studentDone = {
    post: { score: 8, total: 8, at: now - 10 * DAY_MS },
    later: { score: 7, total: 8, at: now - 3 * DAY_MS },
    unitId: 'place-1'
  };
  const alertDone = K.checkStudentRetentionAlert(studentDone, now);
  assert.equal(alertDone.hasAlert, false);
  assert.equal(alertDone.count, 0);

  // Case 4: Student object with units map
  const studentMulti = {
    units: {
      'music-1': { post: { at: now - 9 * DAY_MS } },
      'shapes-1': { post: { at: now - 2 * DAY_MS } }
    }
  };
  const alertMulti = K.checkStudentRetentionAlert(studentMulti, now);
  assert.equal(alertMulti.hasAlert, true);
  assert.equal(alertMulti.count, 1);
  assert.equal(alertMulti.dueUnits[0].unitId, 'music-1');

  // Verify S.checkStudentRetentionAlert handles units map identically
  const alertMultiS = S.checkStudentRetentionAlert(studentMulti, now);
  assert.equal(alertMultiS.hasAlert, true);
  assert.equal(alertMultiS.count, 1);
  assert.equal(alertMultiS.dueUnits[0].unitId, 'music-1');

  // Case 5: Student object with unitResume map
  const studentResume = {
    unitResume: {
      'times-1': { completedAt: now - 9 * DAY_MS }
    }
  };
  const alertResumeK = K.checkStudentRetentionAlert(studentResume, now);
  assert.equal(alertResumeK.hasAlert, true);
  assert.equal(alertResumeK.primaryUnit.unitId, 'times-1');

  const alertResumeS = S.checkStudentRetentionAlert(studentResume, now);
  assert.equal(alertResumeS.hasAlert, true);
  assert.equal(alertResumeS.primaryUnit.unitId, 'times-1');

  // Case 6: Plain dictionary of unit records
  const studentDirect = {
    'music-1': { post: { at: now - 11 * DAY_MS } },
    'ignored-non-object': 42
  };
  const alertDirectK = K.checkStudentRetentionAlert(studentDirect, now);
  assert.equal(alertDirectK.hasAlert, true);
  assert.equal(alertDirectK.primaryUnit.unitId, 'music-1');

  const alertDirectS = S.checkStudentRetentionAlert(studentDirect, now);
  assert.equal(alertDirectS.hasAlert, true);
  assert.equal(alertDirectS.primaryUnit.unitId, 'music-1');
});

test('renderStudentRetentionAlert outputs accessible alert banner with role="alert" and action button', () => {
  const alertData = {
    hasAlert: true,
    count: 1,
    primaryUnit: { unitId: 'frac-4', elapsedDays: 7 },
    dueUnits: [{ unitId: 'frac-4', elapsedDays: 7 }],
    message: 'חלפו 7 ימים מאז השלמת יחידת הלימוד. הגיע הזמן לבדיקת שימור שבועי קצרה!'
  };

  const html = S.renderStudentRetentionAlert(alertData);

  assert.ok(html.includes('class="student-retention-alert active"'), 'has active alert class');
  assert.ok(html.includes('role="alert"'), 'has role="alert" attribute');
  assert.ok(html.includes('data-testid="retention-student-alert"'), 'has testid');
  assert.ok(html.includes('data-unit="frac-4"'), 'has data-unit attribute');
  assert.ok(html.includes('data-action="start-later"'), 'has start later action button');
  assert.ok(html.includes('התחל בדיקת שימור'), 'has Hebrew button label');

  // When no alert, returns empty string
  const emptyHtml = S.renderStudentRetentionAlert({ hasAlert: false, dueUnits: [] });
  assert.equal(emptyHtml, '');
});

test('units.js provides extended check metadata and identifies the central units', () => {
  assert.ok(Array.isArray(X.EXTENDED_UNITS), 'X.EXTENDED_UNITS is an array');
  assert.ok(X.EXTENDED_UNITS.includes('times-1'), 'times-1 is in EXTENDED_UNITS');
  assert.ok(X.EXTENDED_UNITS.includes('place-1'), 'place-1 is in EXTENDED_UNITS');
  assert.ok(X.EXTENDED_UNITS.includes('music-1'), 'music-1 is in EXTENDED_UNITS');
  assert.ok(X.EXTENDED_UNITS.includes('frac-4'), 'frac-4 is in EXTENDED_UNITS');

  assert.equal(X.hasExtendedChecks('times-1'), true);
  assert.equal(X.hasExtendedChecks('place-1'), true);
  assert.equal(X.hasExtendedChecks('shapes-1'), false);

  const timesUnit = X.UNITS.find((u) => u.id === 'times-1');
  assert.ok(timesUnit, 'times-1 unit exists');
  assert.equal(timesUnit.hasExtendedChecks, true);
  assert.ok(timesUnit.extendedCheckConfig.supported);
  assert.equal(timesUnit.extendedCheckConfig.questionsCount, 8);

  const placeUnit = X.UNITS.find((u) => u.id === 'place-1');
  assert.ok(placeUnit, 'place-1 unit exists');
  assert.equal(placeUnit.hasExtendedChecks, true);
  assert.ok(placeUnit.extendedCheckConfig.supported);
  assert.equal(placeUnit.extendedCheckConfig.questionsCount, 8);

  const extendedList = X.getExtendedUnits();
  assert.equal(extendedList.length, 2);
  assert.deepEqual(extendedList.map((u) => u.id).sort(), ['place-1', 'times-1']);
});

test('end-to-end integration: extended diagnostic test scores feed into retention tracking and timeline rendering', () => {
  const unitId = 'times-1';
  const preItems = K.checkForExtended(unitId, 'pre');
  const postItems = K.checkForExtended(unitId, 'post');
  const laterItems = K.checkForExtended(unitId, 'later');

  const now = 1733000000000;
  const tPre = now - 8 * DAY_MS;
  const tPost = now - 7 * DAY_MS;
  const tLater = now;

  // 1. Pre check: 3 / 8
  const preAnswers = {};
  for (let i = 0; i < 3; i++) preAnswers[preItems[i].id] = String(preItems[i].answer);
  const preResult = K.scoreExtended(unitId, 'pre', preAnswers);
  preResult.at = tPre;

  // 2. Post check: 8 / 8
  const postAnswers = {};
  for (let i = 0; i < 8; i++) postAnswers[postItems[i].id] = String(postItems[i].answer);
  const postResult = K.scoreExtended(unitId, 'post', postAnswers);
  postResult.at = tPost;

  // 3. Check alert when 7 days elapsed before later check
  const alertCheck = K.checkStudentRetentionAlert({ unitId, post: postResult, later: null }, now);
  assert.equal(alertCheck.hasAlert, true);
  const alertHtml = S.renderStudentRetentionAlert(alertCheck);
  assert.ok(alertHtml.includes('times-1'));

  // 4. Later check: 7 / 8
  const laterAnswers = {};
  for (let i = 0; i < 7; i++) laterAnswers[laterItems[i].id] = String(laterItems[i].answer);
  const laterResult = K.scoreExtended(unitId, 'later', laterAnswers);
  laterResult.at = tLater;

  // 5. Timeline calculation and rendering
  const timeline = S.computeRetentionTimeline({
    unitId: unitId,
    pre: preResult,
    post: postResult,
    later: laterResult
  }, { now: now });

  assert.equal(timeline.pre.pct, 37.5);
  assert.equal(timeline.post.pct, 100);
  assert.equal(timeline.later.pct, 87.5);
  assert.equal(timeline.retentionRate, 88);
  assert.equal(timeline.status, 'completed_retained');

  const timelineHtml = S.renderRetentionTimeline(timeline);
  assert.ok(timelineHtml.includes('87.5%'));
  assert.ok(timelineHtml.includes('שימור מצוין (88%)'));
  assert.ok(timelineHtml.includes('data-retention-rate="88"'));
});

const Store = require('../pilot/js/store.js');

function memStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

function correctAnswers(items, n) {
  const a = {};
  for (let i = 0; i < n; i++) a[items[i].id] = String(items[i].answer);
  return a;
}

test('edge: extended results are saved and read back after a reload, and drive the retention timeline', () => {
  const storage = memStorage();
  const unitId = 'times-1';
  const now = 1733000000000;
  const store1 = Store.create(storage);
  const row = store1.progress('kid1', unitId);
  row.pre = K.scoreExtended(unitId, 'pre', correctAnswers(K.checkForExtended(unitId, 'pre'), 3));
  row.pre.at = now - 8 * DAY_MS;
  row.post = K.scoreExtended(unitId, 'post', correctAnswers(K.checkForExtended(unitId, 'post'), 8));
  row.post.at = now - 7 * DAY_MS;
  store1.saveProgress('kid1', unitId, row);

  // Reload: a fresh store over the same storage sees the saved scores.
  const store2 = Store.create(storage);
  const back = store2.progress('kid1', unitId);
  assert.equal(back.pre.score, 3);
  assert.equal(back.pre.total, 8);
  assert.equal(back.post.score, 8);

  const timeline = S.computeRetentionTimeline({ unitId, pre: back.pre, post: back.post, later: back.later }, { now });
  assert.equal(timeline.pre.pct, 37.5);
  assert.equal(timeline.post.pct, 100);
  assert.ok(S.renderRetentionTimeline(timeline).includes('data-retention-rate'));
});

test('edge: zero answers — an empty submission scores 0, saves, and reloads as a real 0% attempt', () => {
  const storage = memStorage();
  const unitId = 'times-1';
  const res = K.scoreExtended(unitId, 'pre', {});
  assert.equal(res.score, 0);
  assert.equal(res.total, 8);
  const resNull = K.scoreExtended(unitId, 'pre', null);
  assert.equal(resNull.score, 0);
  assert.equal(resNull.total, 8);

  const store1 = Store.create(storage);
  const row = store1.progress('kid2', unitId);
  row.pre = res;
  store1.saveProgress('kid2', unitId, row);

  const back = Store.create(storage).progress('kid2', unitId);
  assert.equal(back.pre.score, 0);
  assert.equal(back.pre.total, 8);
  const timeline = S.computeRetentionTimeline({ unitId, pre: back.pre, post: null, later: null }, { now: res.at });
  assert.equal(timeline.pre.pct, 0);
});

test('edge: partial answers — unanswered items count as wrong and are recorded as blanks', () => {
  const unitId = 'times-1';
  const items = K.checkForExtended(unitId, 'pre');
  const answers = correctAnswers(items, 3); // 3 correct
  answers[items[3].id] = String(items[3].answer) + '9'; // 1 wrong
  answers[items[4].id] = String(items[4].answer) + '9'; // 1 wrong
  // items 5..7 left unanswered
  const res = K.scoreExtended(unitId, 'pre', answers);
  assert.equal(res.score, 3);
  assert.equal(res.total, 8);
  assert.equal(res.answers[items[5].id], '');
  assert.equal(res.answers[items[7].id], '');
});

test('edge: retry — a second attempt at the same phase replaces the first after reload', () => {
  const storage = memStorage();
  const unitId = 'times-1';
  const store1 = Store.create(storage);

  const first = K.scoreExtended(unitId, 'pre', correctAnswers(K.checkForExtended(unitId, 'pre'), 2));
  first.at = 1732000000000;
  const row1 = store1.progress('kid3', unitId);
  row1.pre = first;
  store1.saveProgress('kid3', unitId, row1);

  // The app's retry pattern: read the row, replace the phase, save again.
  const second = K.scoreExtended(unitId, 'pre', correctAnswers(K.checkForExtended(unitId, 'pre'), 7));
  second.at = 1732500000000;
  const row2 = store1.progress('kid3', unitId);
  row2.pre = second;
  store1.saveProgress('kid3', unitId, row2);

  const back = Store.create(storage).progress('kid3', unitId);
  assert.equal(back.pre.score, 7);
  assert.equal(back.pre.at, 1732500000000);
});
