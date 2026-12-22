// MelodyMath — playLoop: learning through play. Wraps the grade practice items
// (banks.js) in a game loop: short stages of 5 questions, points, a streak
// bonus, stars per stage and named levels. Progress is kept on this device
// only (localStorage, one key) and never touches mastery or teacher records.
//
//   points   5 + 5 × item level (10/15/20); half after a hint; +2 per answer
//            in a streak (capped at +10). A wrong answer gives 0 and resets
//            the streak — nothing is ever taken away.
//   stage    5 questions; 5 right = 3 stars, 4 = 2, 3 = 1.
//   pace     two right in a row moves the difficulty up, two wrong down (1..3),
//            the same rule as adaptive.js.
// Pure logic; the screen is src/components/PlayLoopScreen.js.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_PLAY_LOOP = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STORAGE_KEY = 'mm.playLoop.v1';
  const STAGE_SIZE = 5;
  const STREAK_STEP = 2, STREAK_CAP = 10;
  const LEVELS = Object.freeze([
    Object.freeze({ min: 0, he: 'צעד ראשון' }),
    Object.freeze({ min: 50, he: 'מתאמנים' }),
    Object.freeze({ min: 120, he: 'שומרי קצב' }),
    Object.freeze({ min: 220, he: 'נגני להקה' }),
    Object.freeze({ min: 350, he: 'סולנים' }),
    Object.freeze({ min: 520, he: 'מנצחי תזמורת' }),
    Object.freeze({ min: 750, he: 'כוכבי במה' }),
    Object.freeze({ min: 1000, he: 'אגדות המוזיקה' }),
  ]);

  function createProgress() { return { points: 0, streak: 0, bestStreak: 0, stages: 0, stars: 0 }; }

  function count(v) { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? n : 0; }

  function sanitize(raw) {
    const p = createProgress();
    if (!raw || typeof raw !== 'object') return p;
    Object.keys(p).forEach(function (k) { p[k] = count(raw[k]); });
    if (p.bestStreak < p.streak) p.bestStreak = p.streak;
    return p;
  }

  function storageOf(storage) {
    if (storage) return storage;
    try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; }
  }

  function load(storage) {
    const s = storageOf(storage);
    if (!s) return createProgress();
    try { return sanitize(JSON.parse(s.getItem(STORAGE_KEY) || 'null')); } catch (e) { return createProgress(); }
  }

  function save(progress, storage) {
    const s = storageOf(storage);
    if (!s) return false;
    try { s.setItem(STORAGE_KEY, JSON.stringify(sanitize(progress))); return true; } catch (e) { return false; }
  }

  // { index, he, min, next, toNext, share } — share is 0..1 of the way to the next level.
  function levelOf(points) {
    const p = count(points);
    let i = 0;
    while (i + 1 < LEVELS.length && p >= LEVELS[i + 1].min) i++;
    const next = i + 1 < LEVELS.length ? LEVELS[i + 1].min : null;
    const span = next == null ? 1 : next - LEVELS[i].min;
    return {
      index: i, he: LEVELS[i].he, min: LEVELS[i].min, next: next,
      toNext: next == null ? 0 : next - p,
      share: next == null ? 1 : (p - LEVELS[i].min) / span,
    };
  }

  function pointsFor(itemLevel, hinted, streak) {
    const lv = Math.min(3, Math.max(1, Math.round(Number(itemLevel)) || 1));
    const base = 5 + 5 * lv;
    const bonus = Math.min(STREAK_CAP, Math.max(0, count(streak) - 1) * STREAK_STEP);
    return (hinted ? Math.ceil(base / 2) : base) + bonus;
  }

  // Returns { progress, gained, levelUp, level }; never mutates `progress`.
  function award(progress, result) {
    const p = sanitize(progress);
    const r = result || {};
    if (!r.correct) {
      const out = Object.assign({}, p, { streak: 0 });
      return { progress: out, gained: 0, levelUp: false, level: levelOf(out.points) };
    }
    const streak = p.streak + 1;
    const gained = pointsFor(r.itemLevel, !!r.hinted, streak);
    const out = Object.assign({}, p, { points: p.points + gained, streak: streak, bestStreak: Math.max(p.bestStreak, streak) });
    const before = levelOf(p.points), after = levelOf(out.points);
    return { progress: out, gained: gained, levelUp: after.index > before.index, level: after };
  }

  function starsFor(correct) {
    const c = count(correct);
    return c >= STAGE_SIZE ? 3 : c === STAGE_SIZE - 1 ? 2 : c === STAGE_SIZE - 2 ? 1 : 0;
  }

  function finishStage(progress, correct) {
    const p = sanitize(progress), stars = starsFor(correct);
    return { progress: Object.assign({}, p, { stages: p.stages + 1, stars: p.stars + stars }), stars: stars };
  }

  // Items a child can answer by typing: a short number or word, no picture,
  // table, number line or sound needed to read the question.
  function playable(it) {
    if (!it || typeof it.prompt !== 'string' || !it.prompt.trim() || it.prompt.length > 140) return false;
    if (it.hear || it.table || it.line || it.bar || it.choices || it.tolerance != null) return false;
    if (typeof it.answer === 'number') return Number.isFinite(it.answer);
    return typeof it.answer === 'string' && it.answer.trim() !== '' && it.answer.length <= 12;
  }

  function nextDifficulty(current, history) {
    const d = Math.min(3, Math.max(1, Number(current) || 1));
    const lastTwo = (history || []).slice(-2);
    if (lastTwo.length < 2) return d;
    if (lastTwo.every(function (x) { return x && x.correct; })) return Math.min(3, d + 1);
    if (lastTwo.every(function (x) { return x && !x.correct; })) return Math.max(1, d - 1);
    return d;
  }

  // Picks an item at the difficulty (or the closest level that has items), not one already used.
  function pickItem(items, difficulty, rand, usedIds) {
    const pool = (items || []).filter(playable);
    if (!pool.length) return null;
    const used = new Set(usedIds || []);
    const fresh = pool.filter(function (it) { return !used.has(it.id); });
    const from = fresh.length ? fresh : pool;
    const r = typeof rand === 'function' ? rand : Math.random;
    for (let gap = 0; gap <= 2; gap++) {
      const at = from.filter(function (it) { return Math.abs((Number(it.level) || 1) - difficulty) === gap; });
      if (at.length) return at[Math.min(at.length - 1, Math.floor(r() * at.length))];
    }
    return from[Math.min(from.length - 1, Math.floor(r() * from.length))];
  }

  return {
    STORAGE_KEY: STORAGE_KEY, STAGE_SIZE: STAGE_SIZE, LEVELS: LEVELS,
    createProgress: createProgress, sanitize: sanitize, load: load, save: save,
    levelOf: levelOf, pointsFor: pointsFor, award: award, starsFor: starsFor, finishStage: finishStage,
    playable: playable, nextDifficulty: nextDifficulty, pickItem: pickItem,
  };
});
