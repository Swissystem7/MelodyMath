// MelodyMath — focus mini-game engine (learning through play).
// Deterministic "find the odd one out" rounds, scoring, and adaptive leveling.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const MIN_LEVEL = 1;
  const MAX_LEVEL = 5;
  const MAX_SPEED_BONUS = 10;

  const SYMBOLS = [
    '♩',
    '♪',
    '♫',
    '♬',
    '♯',
    '♭',
    '𝄞',
    '★',
    '●',
    '▲',
    '■',
    '◆',
    '♦',
    '♣',
    '♠',
    '♥',
  ];

  function clampLevel(level) {
    const n = Number(level);
    if (!Number.isFinite(n)) return MIN_LEVEL;
    return Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, Math.round(n)));
  }

  function hashSeed(seed) {
    if (typeof seed === 'number' && Number.isFinite(seed)) {
      return Math.trunc(seed) >>> 0;
    }
    const str = String(seed == null ? 0 : seed);
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeRng(seedInt) {
    let state = seedInt >>> 0;
    return function next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createFocusRound(seed, level) {
    const clampedLevel = clampLevel(level);
    const count = 4 + clampedLevel;
    const timeLimitMs = 12000 - clampedLevel * 1500;
    const rng = makeRng(hashSeed(seed) ^ Math.imul(clampedLevel, 0x9e3779b1));

    const commonIdx = Math.floor(rng() * SYMBOLS.length);
    let oddSymIdx = Math.floor(rng() * (SYMBOLS.length - 1));
    if (oddSymIdx >= commonIdx) oddSymIdx += 1;

    const commonSymbol = SYMBOLS[commonIdx];
    const oddSymbol = SYMBOLS[oddSymIdx];
    const oddIndex = Math.floor(rng() * count);

    const items = [];
    for (let i = 0; i < count; i += 1) {
      items.push(i === oddIndex ? oddSymbol : commonSymbol);
    }

    return {
      level: clampedLevel,
      items: items,
      oddIndex: oddIndex,
      timeLimitMs: timeLimitMs,
    };
  }

  function isValidRound(round) {
    if (!round || typeof round !== 'object') return false;
    if (!Array.isArray(round.items) || round.items.length === 0) return false;
    if (
      typeof round.level !== 'number' ||
      !Number.isInteger(round.level) ||
      round.level < MIN_LEVEL ||
      round.level > MAX_LEVEL
    ) {
      return false;
    }
    if (
      typeof round.oddIndex !== 'number' ||
      !Number.isInteger(round.oddIndex) ||
      round.oddIndex < 0 ||
      round.oddIndex >= round.items.length
    ) {
      return false;
    }
    if (
      typeof round.timeLimitMs !== 'number' ||
      !Number.isFinite(round.timeLimitMs) ||
      round.timeLimitMs <= 0
    ) {
      return false;
    }
    return true;
  }

  function scoreFocusAnswer(round, chosenIndex, elapsedMs) {
    const invalid = { correct: false, points: 0, timedOut: false };
    if (!isValidRound(round)) return invalid;
    if (
      typeof chosenIndex !== 'number' ||
      !Number.isInteger(chosenIndex) ||
      chosenIndex < 0 ||
      chosenIndex >= round.items.length
    ) {
      return invalid;
    }
    if (
      typeof elapsedMs !== 'number' ||
      !Number.isFinite(elapsedMs) ||
      elapsedMs < 0
    ) {
      return invalid;
    }

    if (elapsedMs > round.timeLimitMs) {
      return { correct: false, points: 0, timedOut: true };
    }

    if (chosenIndex !== round.oddIndex) {
      return { correct: false, points: 0, timedOut: false };
    }

    const basePoints = 10 * round.level;
    const rawBonus = Math.floor(
      ((round.timeLimitMs - elapsedMs) * MAX_SPEED_BONUS) / round.timeLimitMs,
    );
    const speedBonus = Math.max(0, Math.min(MAX_SPEED_BONUS, rawBonus));

    return {
      correct: true,
      points: basePoints + speedBonus,
      timedOut: false,
    };
  }

  function nextFocusLevel(level, lastResults) {
    const current = clampLevel(level);
    if (!Array.isArray(lastResults) || lastResults.length === 0) {
      return current;
    }
    const len = lastResults.length;
    if (
      len >= 3 &&
      lastResults[len - 1] === true &&
      lastResults[len - 2] === true &&
      lastResults[len - 3] === true
    ) {
      return Math.min(MAX_LEVEL, current + 1);
    }
    if (
      len >= 2 &&
      lastResults[len - 1] === false &&
      lastResults[len - 2] === false
    ) {
      return Math.max(MIN_LEVEL, current - 1);
    }
    return current;
  }

  return {
    createFocusRound: createFocusRound,
    scoreFocusAnswer: scoreFocusAnswer,
    nextFocusLevel: nextFocusLevel,
  };
});
