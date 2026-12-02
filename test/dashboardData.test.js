const assert = require('node:assert');
const test = require('node:test');

let dashboardLogic = null;
try {
  dashboardLogic = require('../src/lib/dashboardLogic.js');
} catch (e) {
  // On base commit dashboardLogic.js does not exist yet
}

const teacherStore = require('../src/lib/teacherStore.js');

test('returns a structured array of student objects containing success rates and total practices extracted from raw teacher store data', () => {
  assert.ok(dashboardLogic, 'dashboardLogic module must be loaded');
  assert.strictEqual(typeof dashboardLogic.getDashboardData, 'function', 'dashboardLogic.getDashboardData must be a function');

  const rawRoster = {
    classCode: 'gimel1',
    students: {
      'נועה': {
        name: 'נועה',
        created: 1000,
        sessions: [
          {
            id: 's1',
            kind: 'practice',
            started: 1000,
            ended: 1100,
            items: [
              { skill: 'חיבור', prompt: '3+4', answer: 7, given: 7, correct: true, at: 1010 },
              { skill: 'חיבור', prompt: '5+2', answer: 7, given: 7, correct: true, at: 1020 },
              { skill: 'כפל', prompt: '3*4', answer: 12, given: 10, correct: false, at: 1030 },
              { skill: 'כפל', prompt: '3*4', answer: 12, given: 11, correct: false, at: 1040 }
            ]
          }
        ]
      },
      'איתי': {
        name: 'איתי',
        created: 1000,
        sessions: [
          {
            id: 's2',
            kind: 'practice',
            started: 1050,
            ended: 1150,
            items: [
              { skill: 'חיסור', prompt: '10-3', answer: 7, given: 7, correct: true, at: 1060 }
            ]
          }
        ]
      }
    }
  };

  const results = dashboardLogic.getDashboardData(rawRoster);

  assert.ok(Array.isArray(results), 'result should be an array');
  assert.strictEqual(results.length, 2, 'should have 2 students');

  const noa = results.find(s => s.name === 'נועה');
  assert.ok(noa, 'student נועה should be present');
  assert.strictEqual(noa.totalPractices, 4, 'total practices should be 4');
  assert.strictEqual(noa.total, 4);
  assert.strictEqual(noa.correct, 2, 'correct count should be 2');
  assert.strictEqual(noa.successRate, 0.5, 'success rate should be 0.5');
  assert.strictEqual(noa.accuracy, 0.5);

  // Skill breakdown to identify gaps
  assert.ok(Array.isArray(noa.perSkill), 'perSkill should be an array');
  const addSkill = noa.perSkill.find(s => s.skill === 'חיבור');
  assert.ok(addSkill, 'addition skill should be present');
  assert.strictEqual(addSkill.total, 2);
  assert.strictEqual(addSkill.correct, 2);
  assert.strictEqual(addSkill.successRate, 1);

  const mulSkill = noa.perSkill.find(s => s.skill === 'כפל');
  assert.ok(mulSkill, 'multiplication skill should be present');
  assert.strictEqual(mulSkill.total, 2);
  assert.strictEqual(mulSkill.correct, 0);
  assert.strictEqual(mulSkill.successRate, 0);

  // Repeating errors to identify gaps
  assert.ok(Array.isArray(noa.repeatingErrors), 'repeatingErrors should be an array');
  assert.strictEqual(noa.repeatingErrors.length, 1, 'should have 1 repeating error');
  assert.strictEqual(noa.repeatingErrors[0].prompt, '3*4');
  assert.strictEqual(noa.repeatingErrors[0].count, 2);

  const itai = results.find(s => s.name === 'איתי');
  assert.ok(itai, 'student איתי should be present');
  assert.strictEqual(itai.totalPractices, 1);
  assert.strictEqual(itai.successRate, 1);
});

test('handles raw JSON string input and empty store data', () => {
  assert.ok(dashboardLogic, 'dashboardLogic module must be loaded');

  const rawJson = JSON.stringify({
    students: {
      'דן': {
        name: 'דן',
        sessions: [
          {
            items: [
              { skill: 'חיבור', prompt: '1+1', answer: 2, given: 2, correct: true }
            ]
          }
        ]
      }
    }
  });

  const fromJson = dashboardLogic.getDashboardData(rawJson);
  assert.strictEqual(fromJson.length, 1);
  assert.strictEqual(fromJson[0].name, 'דן');
  assert.strictEqual(fromJson[0].totalPractices, 1);
  assert.strictEqual(fromJson[0].successRate, 1);

  const empty = dashboardLogic.getDashboardData({});
  assert.deepStrictEqual(empty, []);
});

test('teacherStore also provides getDashboardData and enriched overview', () => {
  assert.strictEqual(typeof teacherStore.getDashboardData, 'function', 'teacherStore.getDashboardData must be a function');

  const mockStorage = {
    getItem: function () {
      return JSON.stringify({
        classCode: 'test-class',
        students: {
          'שרה': {
            name: 'שרה',
            sessions: [
              {
                id: 's1',
                items: [
                  { skill: 'חיבור', prompt: '2+2', correct: true },
                  { skill: 'חיבור', prompt: '3+3', correct: false }
                ]
              }
            ]
          }
        }
      });
    }
  };

  const data = teacherStore.getDashboardData('test-class', mockStorage);
  assert.strictEqual(data.length, 1);
  assert.strictEqual(data[0].name, 'שרה');
  assert.strictEqual(data[0].totalPractices, 2);
  assert.strictEqual(data[0].successRate, 0.5);
  assert.ok(Array.isArray(data[0].perSkill));
});

test('getDashboardData handles student input as an array and data.students as an array, sorting Hebrew names correctly', () => {
  const studentArray = [
    { name: 'זאב', sessions: [{ items: [{ correct: true }] }] },
    { name: 'אבי', sessions: [{ items: [{ correct: true }] }] },
    { name: 'בני', sessions: [{ items: [{ correct: true }] }] }
  ];

  const results = dashboardLogic.getDashboardData(studentArray);
  assert.strictEqual(results.length, 3);
  assert.strictEqual(results[0].name, 'אבי');
  assert.strictEqual(results[1].name, 'בני');
  assert.strictEqual(results[2].name, 'זאב');

  const containerObj = {
    students: [
      { name: 'דוד', sessions: [{ items: [{ correct: true }] }] },
      { name: 'אדם', sessions: [{ items: [{ correct: true }] }] }
    ]
  };
  const containerResults = dashboardLogic.getDashboardData(containerObj);
  assert.strictEqual(containerResults.length, 2);
  assert.strictEqual(containerResults[0].name, 'אדם');
  assert.strictEqual(containerResults[1].name, 'דוד');
});

test('buildStudentReport correctly computes current and best streaks', () => {
  const report = dashboardLogic.buildStudentReport({
    name: 'רן',
    sessions: [
      {
        items: [
          { correct: true },
          { correct: true },
          { correct: false },
          { correct: true },
          { correct: true },
          { correct: true }
        ]
      }
    ]
  });
  assert.deepStrictEqual(report.streak, { current: 3, best: 3 });
});

test('buildStudentReport includes repeating errors only when count >= 2 and sorts them descending by count', () => {
  const report = dashboardLogic.buildStudentReport({
    name: 'תמר',
    sessions: [
      {
        items: [
          { skill: 'חיבור', prompt: '1+1', correct: false },
          { skill: 'חיבור', prompt: '1+1', correct: false },
          { skill: 'חיבור', prompt: '1+1', correct: false },
          { skill: 'כפל', prompt: '2*2', correct: false },
          { skill: 'כפל', prompt: '2*2', correct: false },
          { skill: 'חיסור', prompt: '5-1', correct: false }
        ]
      }
    ]
  });
  assert.strictEqual(report.repeatingErrors.length, 2);
  assert.strictEqual(report.repeatingErrors[0].prompt, '1+1');
  assert.strictEqual(report.repeatingErrors[0].count, 3);
  assert.strictEqual(report.repeatingErrors[1].prompt, '2*2');
  assert.strictEqual(report.repeatingErrors[1].count, 2);
});

test('getDashboardData returns empty array on invalid JSON string or non-object store data', () => {
  assert.deepStrictEqual(dashboardLogic.getDashboardData('not-valid-json'), []);
  assert.deepStrictEqual(dashboardLogic.getDashboardData(null), []);
  assert.deepStrictEqual(dashboardLogic.getDashboardData(123), []);
});

test('getDashboardData supports storage interface with getItem returning JSON with students array', () => {
  const storageWithItem = {
    getItem: function (key) {
      if (key === 'mm-roster-v1:default') {
        return JSON.stringify({
          students: [
            { name: 'דינה', sessions: [{ items: [{ correct: true }] }] },
            { name: 'אורי', sessions: [{ items: [{ correct: true }] }] }
          ]
        });
      }
      return null;
    }
  };
  const results = dashboardLogic.getDashboardData(storageWithItem);
  assert.strictEqual(results.length, 2);
  assert.strictEqual(results[0].name, 'אורי');
  assert.strictEqual(results[1].name, 'דינה');
});
