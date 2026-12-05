// MelodyMath — dashboard progress data aggregation logic.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.dashboardLogic = api;
    Object.assign(root, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  // Hebrew fallback wording lives in dashboardStrings.js so a teacher-facing
  // label can change without touching the aggregation math (same split as the
  // measurement conversion cards).
  const { DASHBOARD_FALLBACKS } = require('./dashboardStrings.js');

  // Raw roster JSON (storage, paste, import) may carry a null session, an
  // items field that is not an array, or a null item. Skip those rows so one
  // bad row does not blank the whole class dashboard with a TypeError.
  function isRow(x) {
    return !!x && typeof x === 'object';
  }

  // Copy an object's own enumerable keys into a null-prototype map so a roster
  // keyed by a name like "__proto__" or "constructor" is stored as a real own
  // property instead of mutating the prototype and vanishing from the board.
  function toStudentMap(obj) {
    const map = Object.create(null);
    if (obj && typeof obj === 'object') {
      Object.keys(obj).forEach(function (k) { map[k] = obj[k]; });
    }
    return map;
  }

  function sessionsOf(student) {
    if (!student || !Array.isArray(student.sessions)) return [];
    return student.sessions.filter(isRow);
  }

  function allItems(student) {
    return sessionsOf(student).reduce(function (acc, session) {
      (Array.isArray(session.items) ? session.items : []).forEach(function (it) {
        if (isRow(it)) acc.push(it);
      });
      return acc;
    }, []);
  }

  function buildStudentReport(student) {
    const items = allItems(student);
    // Null-prototype maps: an imported item whose skill or prompt is a
    // prototype key (constructor, __proto__) must count like any other text
    // instead of vanishing from the report and writing into Object.prototype.
    const bySkill = Object.create(null);
    items.forEach(function (it) {
      const k = it.skill || DASHBOARD_FALLBACKS.skill;
      const g = bySkill[k] || (bySkill[k] = { skill: k, total: 0, correct: 0 });
      g.total += 1;
      if (it.correct) g.correct += 1;
    });

    let current = 0;
    let best = 0;
    items.forEach(function (it) {
      if (it.correct) {
        current += 1;
        if (current > best) best = current;
      } else {
        current = 0;
      }
    });

    const missCount = Object.create(null);
    items.forEach(function (it) {
      if (it.correct) return;
      const key = it.prompt || it.skill || DASHBOARD_FALLBACKS.prompt;
      if (!missCount[key]) missCount[key] = { prompt: key, skill: it.skill || DASHBOARD_FALLBACKS.kind, count: 0 };
      missCount[key].count += 1;
    });

    const repeatingErrors = Object.keys(missCount)
      .map(function (k) { return missCount[k]; })
      .filter(function (x) { return x.count >= 2; })
      .sort(function (a, b) { return b.count - a.count; });

    const perSkill = Object.keys(bySkill).map(function (k) {
      const g = bySkill[k];
      const acc = g.total ? g.correct / g.total : 0;
      return {
        skill: g.skill,
        total: g.total,
        correct: g.correct,
        accuracy: acc,
        successRate: acc,
      };
    });

    const correctCount = items.filter(function (it) { return it.correct; }).length;
    const totalCount = items.length;
    const accuracy = totalCount ? correctCount / totalCount : 0;

    return {
      name: student && student.name ? student.name : '',
      total: totalCount,
      correct: correctCount,
      accuracy: accuracy,
      successRate: accuracy,
      perSkill: perSkill,
      repeatingErrors: repeatingErrors,
      streak: { current: current, best: best },
    };
  }

  function getDashboardData(rawStoreData) {
    let data = rawStoreData;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch (e) {
        data = null;
      }
    }

    let studentsMap = Object.create(null);
    if (data && typeof data === 'object') {
      if (data.students && typeof data.students === 'object') {
        if (Array.isArray(data.students)) {
          data.students.forEach(function (st) {
            if (st && st.name) studentsMap[st.name] = st;
          });
        } else {
          studentsMap = toStudentMap(data.students);
        }
      } else if (Array.isArray(data)) {
        data.forEach(function (st) {
          if (st && st.name) studentsMap[st.name] = st;
        });
      } else if (typeof data.getItem === 'function') {
        try {
          const raw = data.getItem('mm-roster-v1:default');
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.students) {
              if (Array.isArray(parsed.students)) {
                parsed.students.forEach(function (st) {
                  if (st && st.name) studentsMap[st.name] = st;
                });
              } else {
                studentsMap = toStudentMap(parsed.students);
              }
            }
          }
        } catch (e) {}
      } else {
        studentsMap = toStudentMap(data);
      }
    }

    const names = Object.keys(studentsMap).sort(function (a, b) {
      return a.localeCompare(b, 'he');
    });

    return names.map(function (name) {
      const student = studentsMap[name] || {};
      const report = buildStudentReport(student);
      const sessions = sessionsOf(student);
      const last = sessions.length ? sessions[sessions.length - 1] : null;
      const notes = Array.isArray(student.notes) ? student.notes.length : 0;

      return {
        name: student.name || name,
        total: report.total,
        totalPractices: report.total,
        correct: report.correct,
        accuracy: report.accuracy,
        successRate: report.successRate,
        perSkill: report.perSkill,
        skills: report.perSkill,
        repeatingErrors: report.repeatingErrors,
        errors: report.repeatingErrors,
        repeating: report.repeatingErrors.length,
        sessions: sessions.length,
        sessionsCount: sessions.length,
        lastAt: last ? last.started : null,
        lastKind: last ? last.kind : '',
        notes: notes,
        streak: report.streak,
      };
    });
  }

  // A single student's report by name, or null when the roster has no such
  // child. Lets a teacher drill into one student from the class board without
  // re-parsing the raw store.
  function getStudentReport(name, rawStoreData) {
    if (name == null) return null;
    const rows = getDashboardData(rawStoreData);
    for (let i = 0; i < rows.length; i += 1) {
      if (rows[i].name === name) return rows[i];
    }
    return null;
  }

  // Class-level roll-up for the teacher summary header: how many children, how
  // many practice items, the pooled accuracy, the widest recurring skill gaps
  // (counted across the whole class) and the names of children below 50%.
  function summarizeClass(rawStoreData) {
    const rows = getDashboardData(rawStoreData);
    let totalPractices = 0;
    let correct = 0;
    const gapTally = Object.create(null);
    rows.forEach(function (row) {
      totalPractices += row.total;
      correct += row.correct;
      (row.repeatingErrors || []).forEach(function (err) {
        const key = err.skill || err.prompt || '?';
        if (!gapTally[key]) gapTally[key] = { skill: key, count: 0 };
        gapTally[key].count += err.count;
      });
    });
    const topGaps = Object.keys(gapTally)
      .map(function (k) { return gapTally[k]; })
      .sort(function (a, b) { return b.count - a.count; });
    const accuracy = totalPractices ? correct / totalPractices : 0;
    return {
      students: rows.length,
      totalPractices: totalPractices,
      correct: correct,
      accuracy: accuracy,
      successRate: accuracy,
      topGaps: topGaps,
      needsHelp: rows
        .filter(function (r) { return r.total > 0 && r.accuracy < 0.5; })
        .map(function (r) { return r.name; }),
    };
  }

  // Round a 0..1 ratio to a whole percentage string ("50%"). Guards against a
  // missing or non-finite value so the board never prints "NaN%".
  function formatPercent(value) {
    const n = typeof value === 'number' && isFinite(value) ? value : 0;
    return Math.round(n * 100) + '%';
  }

  return {
    isRow: isRow,
    sessionsOf: sessionsOf,
    allItems: allItems,
    buildStudentReport: buildStudentReport,
    getDashboardData: getDashboardData,
    getStudentReport: getStudentReport,
    summarizeClass: summarizeClass,
    formatPercent: formatPercent,
    extractDashboardData: getDashboardData,
    formatDashboardData: getDashboardData,
  };
});
