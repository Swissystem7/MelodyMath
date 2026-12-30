// MelodyMath — «שברים במקצב»: fill a 4/4 bar with whole / half / quarter
// notes until the bar is worth exactly 1.
//
// All arithmetic is exact rational arithmetic on integers (numerator and
// denominator, reduced by gcd, compared by cross-multiplication). No
// floating point is ever involved in a sum or a verdict, so 1/4 + 1/4 +
// 1/4 + 1/4 is exactly 1 — never 0.9999999.
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  // A reduced fraction { n, d } with d > 0. Integers only.
  function frac(n, d) {
    n = Number(n);
    d = d === undefined ? 1 : Number(d);
    if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) return null;
    if (d < 0) {
      n = -n;
      d = -d;
    }
    if (n === 0) return { n: 0, d: 1 };
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  function addFrac(a, b) {
    return frac(a.n * b.d + b.n * a.d, a.d * b.d);
  }

  function subFrac(a, b) {
    return frac(a.n * b.d - b.n * a.d, a.d * b.d);
  }

  // -1 / 0 / 1 by cross-multiplication — exact for any size of integers here.
  function cmpFrac(a, b) {
    const diff = a.n * b.d - b.n * a.d;
    return diff > 0 ? 1 : diff < 0 ? -1 : 0;
  }

  function fracToString(f) {
    if (!f) return '';
    return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`;
  }

  const ONE = { n: 1, d: 1 };

  // The three notes of the exercise. eighths is the width on the bar's
  // 8-cell track (a whole 4/4 bar is 8 eighths) — an integer, so rendering
  // is exact too.
  const NOTES = {
    whole: { id: 'whole', he: 'תו שלם', frac: { n: 1, d: 1 }, eighths: 8 },
    half: { id: 'half', he: 'חצי תו', frac: { n: 1, d: 2 }, eighths: 4 },
    quarter: { id: 'quarter', he: 'רבע תו', frac: { n: 1, d: 4 }, eighths: 2 },
  };
  const NOTE_ORDER = ['whole', 'half', 'quarter'];

  function noteOf(id) {
    return NOTES[id] || null;
  }

  // Sum of a list of note ids as an exact fraction; null if any id is unknown.
  function sumNotes(ids) {
    let total = { n: 0, d: 1 };
    for (const id of ids || []) {
      const note = NOTES[id];
      if (!note) return null;
      total = addFrac(total, note.frac);
    }
    return total;
  }

  function eighthsOf(ids) {
    let total = 0;
    for (const id of ids || []) {
      const note = NOTES[id];
      if (!note) return null;
      total += note.eighths;
    }
    return total;
  }

  // The verdict for a filled bar: how its exact sum stands against 1, and
  // by how much (an exact fraction, always positive).
  function verdict(ids) {
    const sum = sumNotes(ids);
    if (!sum) return null;
    const c = cmpFrac(sum, ONE);
    if (c === 0) return { state: 'exact', sum, diff: { n: 0, d: 1 } };
    if (c < 0) return { state: 'under', sum, diff: subFrac(ONE, sum) };
    return { state: 'over', sum, diff: subFrac(sum, ONE) };
  }

  // Eight rounds. `given` notes are already in the bar and locked; the
  // child completes the bar to exactly 1. The last two rounds start full —
  // the exercise there is to check and hear that the bar is already whole.
  const ROUNDS = [
    { given: [], prompt: 'מלאו את התיבה מאפס: בחרו תווים עד שהתיבה שווה בדיוק 1.' },
    { given: ['half'], prompt: 'בתיבה כבר יש חצי תו. השלימו אותה ל־1.' },
    { given: ['quarter'], prompt: 'בתיבה כבר יש רבע תו. השלימו אותה ל־1.' },
    { given: ['quarter', 'quarter'], prompt: 'שני רבעים כבר בתיבה. כמה עוד חסר ל־1?' },
    { given: ['half', 'quarter'], prompt: 'חצי ורבע כבר בתיבה. מה משלים ל־1?' },
    { given: ['quarter', 'quarter', 'quarter'], prompt: 'שלושה רבעים כבר בתיבה. מה משלים ל־1?' },
    { given: ['half', 'half'], prompt: 'שני חצאים בתיבה. האם התיבה מלאה? בדקו.' },
    { given: ['whole'], prompt: 'תו שלם אחד בתיבה. האם התיבה מלאה? בדקו.' },
  ];

  // Points for a round solved on the given check attempt (1-based).
  function pointsFor(attempt) {
    if (attempt <= 1) return 100;
    if (attempt === 2) return 60;
    return 30;
  }

  return {
    gcd,
    frac,
    addFrac,
    subFrac,
    cmpFrac,
    fracToString,
    ONE,
    NOTES,
    NOTE_ORDER,
    noteOf,
    sumNotes,
    eighthsOf,
    verdict,
    ROUNDS,
    pointsFor,
  };
});
