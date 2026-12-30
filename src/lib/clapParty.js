// MelodyMath — «מסיבת המחיאות»: addition and subtraction to 20, by ear.
// Two short bars of taps sound (a, then b); the child taps the total —
// a + b, or a − b — while the tempo keeps running, and the chorus is
// completed only if the count is right when the response window closes.
//
// Pure round/scoring logic lives here so it can be unit-tested; the page
// (clap-party.html) owns the clock, the sounds and the dots.
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  // Ten rounds: six additions, four subtractions, all within 20, growing
  // gently — the first three stay at 11 or under, the last is the full 20.
  const ROUNDS = [
    { op: '+', a: 5, b: 4 },
    { op: '+', a: 3, b: 7 },
    { op: '+', a: 6, b: 5 },
    { op: '-', a: 9, b: 4 },
    { op: '+', a: 8, b: 7 },
    { op: '-', a: 14, b: 6 },
    { op: '+', a: 9, b: 8 },
    { op: '-', a: 18, b: 6 },
    { op: '+', a: 7, b: 6 },
    { op: '+', a: 12, b: 8 },
  ];

  function answerOf(round) {
    if (!round) return null;
    return round.op === '-' ? round.a - round.b : round.a + round.b;
  }

  // Exact count: full points. One tap off: the chorus nearly lands — 40.
  // Anything else: 0, and the right count is played back for the child.
  function scoreFor(expected, tapped) {
    if (!Number.isInteger(expected) || !Number.isInteger(tapped) || tapped < 0) return 0;
    if (tapped === expected) return 100;
    if (Math.abs(tapped - expected) === 1) return 40;
    return 0;
  }

  // Beats in the response window: long enough to tap the answer at a
  // child's pace while the tempo runs, short enough to stay a game.
  function responseBeats(expected) {
    if (expected <= 10) return 8;
    if (expected <= 15) return 10;
    return 12;
  }

  return { ROUNDS, answerOf, scoreFor, responseBeats };
});
