// Grades ד׳–ו׳ diagnosis: until this fix, banks.GRADE_SKILLS listed only
// 3–4 skills for the upper grades, so the diagnostic never asked about
// the rest of what those grades teach (grade ה׳ teaches 12 topics; its
// bank knew 3 skills), and learnerPlan had no FRAG row for those skills,
// so even a measured difficulty landed on no topic and fell out of the
// personal plan. The items existed in the bank all along — the skills
// were simply not exposed. These tests pin the exposure: a diagnostic
// pair and real practice depth for every listed skill, and a plan path
// for the cases that used to fall out (factors and geometry in ה׳).
const test = require('node:test');
const assert = require('node:assert/strict');
const banks = require('../src/lib/banks');
const plan = require('../src/lib/learnerPlan');

const NOW = Date.UTC(2026, 9, 23, 12, 0, 0);
const GRADES = ['ד', 'ה', 'ו'];

test('every skill listed for grades ד׳–ו׳ has a diagnostic pair and practice depth at all levels', () => {
  GRADES.forEach((g) => {
    const diag = banks.diagnosticItems(g);
    banks.skillsForGrade(g).forEach((skill) => {
      const pair = diag.filter((it) => it.skill === skill);
      assert.equal(pair.length, 2, g + ' ' + skill + ': diagnostic pair');
      pair.forEach((it) => assert.equal(it.grade, g, g + ' ' + skill));
      const rows = banks.rowsOf(skill, g, true);
      assert.ok(rows.length >= 8, g + ' ' + skill + ': only ' + rows.length + ' practice items');
      [1, 2, 3].forEach((level) => {
        assert.ok(rows.filter((it) => it.level === level).length >= 2, g + ' ' + skill + ': fewer than 2 at level ' + level);
      });
    });
  });
});

test('the upper-grade diagnostics now cover what the grades teach', () => {
  assert.equal(banks.diagnosticItems('ד').length, 22); // 11 skills × 2 (was 8)
  assert.equal(banks.diagnosticItems('ה').length, 18); // 9 skills × 2 (was 6)
  assert.equal(banks.diagnosticItems('ו').length, 18); // 9 skills × 2 (was 8)
  // The two cases that fell out before: grade-ה׳ geometry and the
  // factors items (tagged division) are asked about at all.
  assert.ok(banks.diagnosticItems('ה').some((it) => it.skill === 'geometry'));
  assert.ok(banks.diagnosticItems('ה').some((it) => it.skill === 'division'));
  assert.ok(banks.diagnosticItems('ו').some((it) => it.skill === 'measurement'));
  assert.ok(banks.diagnosticItems('ד').some((it) => it.skill === 'data'));
});

test('a grade-ה׳ child weak in geometry gets a plan path (the angles/geometry case)', () => {
  const input = { grade: 'ה', now: NOW, perSkill: [{ skill: 'geometry', total: 4, correct: 0 }] };
  const gaps = plan.topGaps(input);
  assert.ok(gaps.some((t) => /משולשים/.test(t)), 'gaps: ' + gaps.join(' | '));
  const p = plan.buildLearnerPlan(input);
  assert.equal(p.ok, true);
  assert.match(p.topic, /משולשים/);
});

test('a grade-ה׳ child weak in division lands on the factors topic', () => {
  const input = { grade: 'ה', now: NOW, perSkill: [{ skill: 'division', total: 4, correct: 1 }] };
  const gaps = plan.topGaps(input);
  assert.ok(gaps.some((t) => /פירוק לגורמים/.test(t)), 'gaps: ' + gaps.join(' | '));
  const p = plan.buildLearnerPlan(input);
  assert.equal(p.ok, true);
  assert.match(p.topic, /פירוק לגורמים/);
});

test('grades ד׳ and ו׳ weak skills land on their topics too', () => {
  const d = plan.buildLearnerPlan({ grade: 'ד', now: NOW, perSkill: [{ skill: 'data', total: 4, correct: 0 }] });
  assert.match(d.topic, /טבלאות ודיאגרמות/);
  const dMult = plan.buildLearnerPlan({ grade: 'ד', now: NOW, perSkill: [{ skill: 'multiplication', total: 4, correct: 0 }] });
  assert.match(dMult.topic, /מספרים עד מיליון/);
  const v = plan.buildLearnerPlan({ grade: 'ו', now: NOW, perSkill: [{ skill: 'measurement', total: 4, correct: 0 }] });
  assert.match(v.topic, /נפח/);
  const vDiv = plan.buildLearnerPlan({ grade: 'ו', now: NOW, perSkill: [{ skill: 'division', total: 4, correct: 1 }] });
  assert.match(vDiv.topic, /כפל וחילוק שברים/);
  const hPlace = plan.buildLearnerPlan({ grade: 'ה', now: NOW, perSkill: [{ skill: 'place_value', total: 4, correct: 0 }] });
  assert.match(hPlace.topic, /מספרים גדולים ממיליון/);
});
