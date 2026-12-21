// MelodyMath — FocusHunt logic: a short focus/attention mini-game, grades א׳–ו׳.
//
// "צייד התווים": a board of note names (דו, רה, מי ...) is shown and the child
// finds every copy of one target note before the clock runs out. Higher grades
// get a bigger board, more copies to find, look-alike distractors and less
// time. A wrong tap costs a little, so the game rewards looking carefully over
// tapping fast. There are no maths items here: it is a short attention warm-up
// before or between practice, so it never reads or writes mastery records.
// Pure logic (seeded, so a round can be replayed and tested); the screen in
// src/components/FocusHuntScreen.js draws it and runs the clock.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_FOCUS_HUNT = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const NOTES = Object.freeze([
    { he: 'דו', hz: 261.63 }, { he: 'רה', hz: 293.66 }, { he: 'מי', hz: 329.63 }, { he: 'פה', hz: 349.23 },
    { he: 'סול', hz: 392 }, { he: 'לה', hz: 440 }, { he: 'סי', hz: 493.88 },
  ]);
  // Notes that look or sound alike in Hebrew, used as harder distractors from grade ג׳.
  const LOOK_ALIKE = Object.freeze({ 'דו': ['רה'], 'רה': ['דו', 'לה'], 'מי': ['סי'], 'פה': ['לה'], 'סול': ['סי'], 'לה': ['רה', 'פה'], 'סי': ['מי', 'סול'] });
  // One row per grade א׳..ו׳: tiles on the board, copies of the target, seconds, look-alike share.
  const LEVELS = Object.freeze([
    Object.freeze({ grade: 1, he: 'א׳', tiles: 9, targets: 3, seconds: 40, alike: 0 }),
    Object.freeze({ grade: 2, he: 'ב׳', tiles: 12, targets: 3, seconds: 40, alike: 0 }),
    Object.freeze({ grade: 3, he: 'ג׳', tiles: 12, targets: 4, seconds: 35, alike: 0.3 }),
    Object.freeze({ grade: 4, he: 'ד׳', tiles: 16, targets: 4, seconds: 35, alike: 0.4 }),
    Object.freeze({ grade: 5, he: 'ה׳', tiles: 16, targets: 5, seconds: 30, alike: 0.5 }),
    Object.freeze({ grade: 6, he: 'ו׳', tiles: 20, targets: 5, seconds: 30, alike: 0.6 }),
  ]);
  const HIT_POINTS = 10, MISS_PENALTY = 3;

  function levelFor(grade) {
    const g = Math.round(Number(grade));
    return LEVELS[Math.min(LEVELS.length, Math.max(1, Number.isFinite(g) ? g : 1)) - 1];
  }

  // mulberry32: small seeded generator, so the same seed gives the same board.
  function rng(seed) {
    let a = (Number(seed) >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pickIndex(rand, n) { return Math.min(n - 1, Math.floor(rand() * n)); }

  function createRound(grade, seed) {
    const level = levelFor(grade);
    const rand = rng(seed);
    const target = NOTES[pickIndex(rand, NOTES.length)].he;
    const others = NOTES.map(function (n) { return n.he; }).filter(function (he) { return he !== target; });
    const alike = LOOK_ALIKE[target] || [];
    const notes = [];
    for (let i = 0; i < level.targets; i++) notes.push(target);
    while (notes.length < level.tiles) {
      const useAlike = alike.length && rand() < level.alike;
      notes.push(useAlike ? alike[pickIndex(rand, alike.length)] : others[pickIndex(rand, others.length)]);
    }
    // Fisher-Yates shuffle with the same generator.
    for (let i = notes.length - 1; i > 0; i--) {
      const j = pickIndex(rand, i + 1);
      const t = notes[i]; notes[i] = notes[j]; notes[j] = t;
    }
    return {
      grade: level.grade, target: target, seed: Number(seed) || 0,
      tiles: notes.map(function (he) { return { he: he, found: false }; }),
      total: level.targets, hits: 0, misses: 0,
      timeLeftMs: level.seconds * 1000, durationMs: level.seconds * 1000,
      status: 'play', last: null,
    };
  }

  function tap(round, index) {
    if (!round || round.status !== 'play') return round;
    const i = Number(index);
    const tile = round.tiles[i];
    if (!tile || tile.found) return Object.assign({}, round, { last: null });
    if (tile.he !== round.target) return Object.assign({}, round, { misses: round.misses + 1, last: 'miss' });
    const tiles = round.tiles.map(function (t, k) { return k === i ? { he: t.he, found: true } : t; });
    const hits = round.hits + 1;
    return Object.assign({}, round, { tiles: tiles, hits: hits, last: 'hit', status: hits >= round.total ? 'won' : 'play' });
  }

  function tick(round, ms) {
    if (!round || round.status !== 'play') return round;
    const left = Math.max(0, round.timeLeftMs - Math.max(0, Number(ms) || 0));
    return Object.assign({}, round, { timeLeftMs: left, status: left === 0 ? 'timeout' : 'play' });
  }

  function secondsLeft(round) { return Math.ceil(Math.max(0, round.timeLeftMs) / 1000); }

  // Points: 10 a find, minus 3 a wrong tap, plus one per second left after a full board. Never below 0.
  function score(round) {
    const bonus = round.status === 'won' ? secondsLeft(round) : 0;
    return Math.max(0, round.hits * HIT_POINTS - round.misses * MISS_PENALTY + bonus);
  }

  // Share of taps that were on the target (1 when there were no taps).
  function accuracy(round) {
    const taps = round.hits + round.misses;
    return taps ? round.hits / taps : 1;
  }

  function messageFor(round) {
    if (round.status === 'won') {
      if (round.misses === 0) return 'מצאתם את כל ה' + round.target + ' בלי אף טעות — ריכוז של אלופים!';
      return 'מצאתם את כל ה' + round.target + '! בפעם הבאה נסו לבדוק לפני שמקישים.';
    }
    if (round.status === 'timeout') return 'נגמר הזמן. מצאתם ' + round.hits + ' מתוך ' + round.total + '. נסו שוב, לאט ובעיון.';
    if (round.last === 'miss') return 'זה לא ' + round.target + '. הסתכלו שוב על המילה.';
    if (round.last === 'hit') return 'יפה! נשארו ' + (round.total - round.hits) + '.';
    return 'מצאו את כל ה' + round.target + ' על הלוח.';
  }

  function hzOf(he) {
    const n = NOTES.find(function (x) { return x.he === he; });
    return n ? n.hz : null;
  }

  return {
    NOTES: NOTES, LEVELS: LEVELS, LOOK_ALIKE: LOOK_ALIKE, HIT_POINTS: HIT_POINTS, MISS_PENALTY: MISS_PENALTY,
    levelFor: levelFor, rng: rng, createRound: createRound, tap: tap, tick: tick,
    secondsLeft: secondsLeft, score: score, accuracy: accuracy, messageFor: messageFor, hzOf: hzOf,
  };
});
