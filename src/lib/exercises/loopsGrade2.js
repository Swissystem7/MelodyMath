// MelodyMath — Grade 2 Loops Set (Issue #1195).
// A loop is a short pattern of sounds that repeats exactly. Ten items in
// the same schema as the existing exercise sets (id / grade / strand /
// standard / skill / level / prompt / hint / answer, plus the set's own
// data fields): identifying a loop, counting its repetitions, finding
// the missing element of a sequence, and completing a sequence.
// Answers are strings or booleans only — the union the receiving code
// accepts since #1193/#1194 — and no answer is a float.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_LOOPS_GRADE2 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  // The smallest unit that tiles the sequence exactly, or null when the
  // sequence is not exact repetitions of one unit.
  function loopUnit(sequence) {
    if (!Array.isArray(sequence) || sequence.length < 2) return null;
    for (let k = 1; k <= sequence.length / 2; k++) {
      if (sequence.length % k !== 0) continue;
      let ok = true;
      for (let i = k; i < sequence.length; i++) {
        if (sequence[i] !== sequence[i % k]) { ok = false; break; }
      }
      if (ok) return sequence.slice(0, k);
    }
    return null;
  }

  function isLoop(sequence) {
    return loopUnit(sequence) !== null;
  }

  function expandLoop(unit, repeats) {
    const out = [];
    for (let r = 0; r < repeats; r++) {
      for (let i = 0; i < unit.length; i++) out.push(unit[i]);
    }
    return out;
  }

  function countToken(sequence, token) {
    if (!Array.isArray(sequence)) return 0;
    return sequence.filter((x) => x === token).length;
  }

  const LOOPS_GRADE2_ITEMS = [
    { id: 'g2-loop-01', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'identify', level: 1,
      pattern: ['תוף', 'מחיאה'], repeats: 3,
      sequence: ['תוף', 'מחיאה', 'תוף', 'מחיאה', 'תוף', 'מחיאה'],
      prompt: 'האם הרצף הוא לופ שחוזר בדיוק? תוף, מחיאה, תוף, מחיאה, תוף, מחיאה',
      answer: true,
      hint: 'אותו זוג חוזר שלוש פעמים: תוף, מחיאה.' },
    { id: 'g2-loop-02', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'identify', level: 2,
      pattern: ['תוף', 'תוף', 'מחיאה'], repeats: 2,
      sequence: ['תוף', 'תוף', 'מחיאה', 'תוף', 'מחיאה', 'מחיאה'],
      prompt: 'האם הרצף הוא לופ שחוזר בדיוק? תוף, תוף, מחיאה, תוף, מחיאה, מחיאה',
      answer: false,
      hint: 'החצי הראשון והחצי השני שונים — זה לא אותו לופ.' },
    { id: 'g2-loop-03', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'identify', level: 2,
      pattern: ['סול', 'סול', 'מי'], repeats: 3,
      sequence: ['סול', 'סול', 'מי', 'סול', 'סול', 'מי', 'סול', 'סול', 'מי'],
      prompt: 'כמה צלילים יש בלופ ברצף? סול, סול, מי, סול, סול, מי, סול, סול, מי',
      answer: '3',
      hint: 'הלופ הוא סול, סול, מי — שלושה צלילים, והוא חוזר שלוש פעמים.' },
    { id: 'g2-loop-04', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'count', level: 1,
      pattern: ['מחיאה', 'מחיאה', 'צעד'], repeats: 4,
      prompt: 'הלופ מחיאה, מחיאה, צעד חוזר 4 פעמים. כמה קולות בסך הכול?',
      answer: '12',
      hint: 'בלופ אחד 3 קולות, ו־3 כפול 4 הם 12.' },
    { id: 'g2-loop-05', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'count', level: 2,
      pattern: ['תוף', 'מחיאה', 'שקט'], total: 15,
      prompt: 'ברצף של לופים יש 15 קולות. הלופ הוא תוף, מחיאה, שקט. כמה פעמים חזר הלופ?',
      answer: '5',
      hint: 'בלופ אחד 3 קולות, ו־15 חלקי 3 הם 5.' },
    { id: 'g2-loop-06', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'count', level: 3,
      pattern: ['תוף', 'תוף', 'מחיאה'], repeats: 3, token: 'תוף',
      prompt: 'הלופ תוף, תוף, מחיאה חוזר 3 פעמים. כמה תופים נשמעים בסך הכול?',
      answer: '6',
      hint: 'בכל לופ 2 תופים, ו־2 כפול 3 הם 6.' },
    { id: 'g2-loop-07', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'missing', level: 1,
      pattern: ['דו', 'מי'],
      sequence: ['דו', 'מי', 'דו', 'מי', 'דו', null],
      prompt: 'איזה צליל חסר בלופ? דו, מי, דו, מי, דו, ?',
      answer: 'מי',
      hint: 'הלופ הוא דו, מי — אחרי דו תמיד בא מי.' },
    { id: 'g2-loop-08', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'missing', level: 2,
      pattern: ['2', '4'],
      sequence: ['2', '4', '2', '4', '2', null],
      prompt: 'איזה מספר חסר בלופ? 2, 4, 2, 4, 2, ?',
      answer: '4',
      hint: 'הלופ הוא 2, 4 — אחרי 2 בא 4.' },
    { id: 'g2-loop-09', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'complete', level: 2,
      pattern: ['מחיאה', 'תוף', 'תוף'],
      sequence: ['מחיאה', 'תוף', 'תוף', 'מחיאה', 'תוף', null],
      prompt: 'איזה קול משלים את הלופ? מחיאה, תוף, תוף, מחיאה, תוף, ?',
      answer: 'תוף',
      hint: 'הלופ הוא מחיאה, תוף, תוף — האיבר האחרון הוא תוף.' },
    { id: 'g2-loop-10', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'complete', level: 3,
      pattern: ['סול', 'לה'],
      sequence: ['סול', 'לה', 'סול', 'לה', 'סול', 'לה', null],
      prompt: 'מה האיבר הבא בלופ? סול, לה, סול, לה, סול, לה, ?',
      answer: 'סול',
      hint: 'הלופ הוא סול, לה — אחרי לה מתחילים שוב מסול.' },
    { id: 'g2-loop-11', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'missing', level: 1,
      pattern: ['דו', 'מי'],
      sequence: ['דו', 'מי', null, 'מי', 'דו', 'מי'],
      prompt: 'איזה צליל חסר באמצע? דו, מי, ?, מי, דו, מי. דו או מי?',
      answer: 'דו',
      hint: 'הלופ הוא דו, מי — במקום השלישי מתחילה חזרה חדשה: דו.' },
    { id: 'g2-loop-12', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'count', level: 2,
      pattern: ['תוף', 'מחיאה', 'מחיאה'], until: 'תוף', untilCount: 3,
      prompt: 'הלופ תוף, מחיאה, מחיאה חוזר עד שנשמעים 3 תופים. כמה קולות בסך הכול?',
      answer: '9',
      hint: 'בכל חזרה תוף אחד — 3 תופים הם 3 חזרות של 3 קולות: 9.' },
    { id: 'g2-loop-13', grade: 'ב', strand: 'numbers', standard: 'G2_LOOPS', skill: 'loops', kind: 'identify', level: 3,
      pattern: ['תוף', 'מחיאה'], repeats: 3,
      sequence: ['תוף', 'מחיאה', 'תוף', 'מחיאה', 'תוף', 'מחיאה'],
      prompt: 'מהו אורך הלופ הקצר ביותר שמרכיב את הרצף? תוף, מחיאה, תוף, מחיאה, תוף, מחיאה',
      answer: '2',
      hint: 'כבר זוג אחד, תוף ומחיאה, חוזר ומרכיב את כל הרצף.' }
  ];

  function getItems() {
    return LOOPS_GRADE2_ITEMS.slice();
  }

  return {
    LOOPS_GRADE2_ITEMS: LOOPS_GRADE2_ITEMS,
    getItems: getItems,
    loopUnit: loopUnit,
    isLoop: isLoop,
    expandLoop: expandLoop,
    countToken: countToken
  };
});
