// MelodyMath — fade ladder for the times-table groove (Refs #665).
//
// The groove always starts at the first group, so a child reaches 7 × 8 by
// counting through the whole column. The ladder moves each fact on its own:
// stage 1 is the full groove, stage 2 starts at the nearest anchor fact
// (×1, ×2, ×5, ×10) and steps up or down, stage 3 has no sound.
// Source: r/matheducation, students who could not answer 8 × 7 without
// singing the whole song of 7; ERIC EJ1486430 (2023). No timer, no points.
// Pure logic: a ladder is a plain object { '7x8': { stage, okAtStage,
// recent, inARow } } and load/save take an injectable storage.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_FADE_LADDER = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function deepFreeze(o) {
    Object.keys(o).forEach(function (k) { if (o[k] && typeof o[k] === 'object') deepFreeze(o[k]); });
    return Object.freeze(o);
  }

  const DATA = deepFreeze({
    stages: [
      {
        id: 1,
        name_he: 'שומעים את כל הגרוב',
        how: 'full groove from beat 1 up to the question (today\'s TimesTableGroove)',
      },
      {
        id: 2,
        name_he: 'מתחילים מעוגן',
        how: 'groove starts at the nearest anchor fact (x1, x2, x5, x10) and steps up or down by the factor',
      },
      {
        id: 3,
        name_he: 'בלי צליל',
        how: 'no sound, facts of this column in mixed order, same 4 answer buttons, no timer',
      },
    ],
    anchors_k: [1, 2, 5, 10],
    anchor_tie_break: 'prefer the lower anchor (counting up)',
    promote: {
      correct_first_try_needed: 2,
      note: 'two first-try correct answers on this fact at the current stage, in two different questions',
    },
    demote: {
      on_wrong_at_stage: {
        '2': 1,
        '3': 2,
      },
    },
    remembered: {
      stage: 3,
      correct_in_a_row: 3,
      label_he: 'זוכר/ת בלי שיר',
    },
    hard_fact: {
      wrong_in_last: 5,
      min_wrong: 2,
      effect: 'appears twice in the stage-3 mixed order and gets one stage-2 replay before its next stage-3 question',
    },
    strings_he: {
      stage1_hint: 'הקשיבו לגרוב עד העצירה',
      stage2_hint: 'מתחילים מ-{anchor} ומוסיפים {factor} בכל צעד',
      stage2_hint_down: 'מתחילים מ-{anchor} ומורידים {factor} בכל צעד',
      stage3_hint: 'הפעם בלי מוזיקה. מה התשובה?',
      promoted: 'עולים שלב! בפעם הבאה מתחילים מאמצע הדרך',
      promoted_3: 'מעולה! בפעם הבאה ננסה בלי צליל',
      back_one: 'נשמע את זה שוב עם הגרוב',
      remembered: 'את/ה זוכר/ת את {factor} × {k} בלי שיר 🎵',
      column_row: '{n} מתוך 10 עובדות בטור של {factor} נזכרות בלי שיר',
    },
  });

  const STORAGE_KEY = 'mm-fade-ladder-v1';
  const FACTORS = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const COLUMN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const TOP_STAGE = DATA.stages.length;
  const NEED = DATA.promote.correct_first_try_needed;

  function factKey(factor, k) { return factor + 'x' + k; }

  const KNOWN = {};
  FACTORS.forEach(function (f) { COLUMN.forEach(function (k) { KNOWN[factKey(f, k)] = true; }); });
  function own(o, key) { return !!o && Object.prototype.hasOwnProperty.call(o, key); }

  // The closest anchor to k; on a tie the lower one, so the child counts up.
  function nearestAnchor(k, anchors) {
    return (anchors || DATA.anchors_k).slice().sort(function (a, b) {
      return Math.abs(a - k) - Math.abs(b - k) || a - b;
    })[0];
  }

  // 7 × 8 -> { anchorK: 10, direction: 'down', steps: 2, path: [70, 63, 56] }.
  function anchorPlan(factor, k) {
    if (!own(KNOWN, factKey(factor, k))) return null;
    const anchorK = nearestAnchor(k);
    const steps = Math.abs(k - anchorK);
    const sign = Math.sign(k - anchorK);
    const path = [];
    for (let i = 0; i <= steps; i++) path.push(factor * (anchorK + sign * i));
    return { anchorK: anchorK, direction: sign > 0 ? 'up' : sign < 0 ? 'down' : 'none', steps: steps, path: path };
  }

  function initialLadder() { return {}; }
  function entry(ladder, key) {
    return own(ladder, key) ? ladder[key] : { stage: 1, okAtStage: 0, recent: [], inARow: 0 };
  }
  function stageOf(ladder, key) { return entry(ladder, key).stage; }

  // One question, by its first try only. Returns a new ladder.
  // Two right answers at a stage move the fact up; a wrong one at stage 2 or 3
  // moves it back one stage and starts that stage's count again.
  function record(ladder, key, correctFirstTry) {
    if (!own(KNOWN, key)) return Object.assign({}, ladder);
    const was = entry(ladder, key);
    const right = !!correctFirstTry;
    let stage = was.stage;
    let ok = was.okAtStage;
    if (right) {
      ok = Math.min(NEED, ok + 1);
      if (ok >= NEED && stage < TOP_STAGE) { stage += 1; ok = 0; }
    } else if (stage > 1) {
      stage = DATA.demote.on_wrong_at_stage[stage];
      ok = 0;
    }
    const next = {
      stage: stage,
      okAtStage: ok,
      recent: was.recent.concat(right).slice(-DATA.hard_fact.wrong_in_last),
      inARow: right && was.stage === TOP_STAGE ? was.inARow + 1 : 0,
    };
    return Object.assign({}, ladder, { [key]: next });
  }

  function isRemembered(ladder, key) {
    const e = entry(ladder, key);
    return e.stage === DATA.remembered.stage && e.inARow >= DATA.remembered.correct_in_a_row;
  }

  function isHard(ladder, key) {
    return entry(ladder, key).recent.filter(function (right) { return !right; }).length >= DATA.hard_fact.min_wrong;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // The stage-3 facts of a column as mixed k values. A hard fact comes twice,
  // never twice in a row; when it is the only stage-3 fact it comes once.
  function stage3Order(ladder, factor, seed) {
    const random = mulberry32(Number(seed) || 0);
    const order = COLUMN.filter(function (k) { return stageOf(ladder, factKey(factor, k)) === TOP_STAGE; });
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const t = order[i]; order[i] = order[j]; order[j] = t;
    }
    if (order.length < 2) return order;
    order.filter(function (k) { return isHard(ladder, factKey(factor, k)); }).forEach(function (k) {
      const free = [];
      for (let i = 0; i <= order.length; i++) if (order[i] !== k && order[i - 1] !== k) free.push(i);
      order.splice(free[Math.floor(random() * free.length)], 0, k);
    });
    return order;
  }

  function columnSummary(ladder, factor) {
    const n = COLUMN.filter(function (k) { return isRemembered(ladder, factKey(factor, k)); }).length;
    return { remembered: n, total: COLUMN.length };
  }

  function count(v) { return Number.isInteger(v) && v > 0 ? v : 0; }

  function load(storage) {
    const out = initialLadder();
    try {
      const raw = storage && storage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : null;
      if (!saved || typeof saved !== 'object') return out;
      Object.keys(KNOWN).forEach(function (key) {
        const e = own(saved, key) ? saved[key] : null;
        if (!e || !Number.isInteger(e.stage) || e.stage < 1 || e.stage > TOP_STAGE) return;
        out[key] = {
          stage: e.stage,
          okAtStage: Math.min(e.stage < TOP_STAGE ? NEED - 1 : NEED, count(e.okAtStage)),
          recent: (Array.isArray(e.recent) ? e.recent : []).filter(function (r) { return typeof r === 'boolean'; }).slice(-DATA.hard_fact.wrong_in_last),
          inARow: e.stage === TOP_STAGE ? count(e.inARow) : 0,
        };
      });
    } catch (e) { return initialLadder(); /* unreadable storage -> start fresh */ }
    return out;
  }

  function save(storage, ladder) {
    if (!storage) return false;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(ladder));
      return true;
    } catch (e) {
      return false;
    }
  }

  return {
    DATA: DATA,
    STORAGE_KEY: STORAGE_KEY,
    factKey: factKey,
    nearestAnchor: nearestAnchor,
    anchorPlan: anchorPlan,
    initialLadder: initialLadder,
    stageOf: stageOf,
    record: record,
    isRemembered: isRemembered,
    isHard: isHard,
    stage3Order: stage3Order,
    columnSummary: columnSummary,
    load: load,
    save: save,
  };
});
