// MelodyMath — Grade 1 Loops Set (Issue #1195, grade-א׳ sibling of the
// grade-2 set in loopsGrade2.js).
// A loop is a short pattern of sounds, shapes or colours that repeats
// exactly. Thirteen items in the same schema as the existing exercise sets
// (id / grade / strand / standard / skill / level / prompt / hint /
// answer, plus the set's own data fields): identifying a loop, counting
// its unit and repetitions, finding the missing element of a sequence,
// and completing a sequence. Grade-א׳ sized: units of two or three,
// small counts.
// Answers are strings or booleans only — the union the receiving code
// accepts since #1193/#1194 — and no answer is a float.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_LOOPS_GRADE1 = api;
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

  const LOOPS_GRADE1_ITEMS = [
    { id: 'g1-loop-01', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'identify', level: 1,
      pattern: ['מחיאה', 'צעד'], repeats: 3,
      sequence: ['מחיאה', 'צעד', 'מחיאה', 'צעד', 'מחיאה', 'צעד'],
      prompt: 'האם הרצף הוא לופ שחוזר בדיוק? מחיאה, צעד, מחיאה, צעד, מחיאה, צעד',
      answer: true,
      hint: 'אותו זוג חוזר שלוש פעמים: מחיאה, צעד.' },
    { id: 'g1-loop-02', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'identify', level: 2,
      pattern: ['פעמון', 'תוף'], repeats: 2,
      sequence: ['פעמון', 'תוף', 'תוף', 'פעמון'],
      prompt: 'האם הרצף הוא לופ שחוזר בדיוק? פעמון, תוף, תוף, פעמון',
      answer: false,
      hint: 'החצי הראשון והחצי השני שונים — זה לא אותו לופ.' },
    { id: 'g1-loop-03', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'identify', level: 2,
      pattern: ['אדום', 'כחול', 'אדום'], repeats: 2,
      sequence: ['אדום', 'כחול', 'אדום', 'אדום', 'כחול', 'אדום'],
      prompt: 'האם הרצף הוא לופ שחוזר בדיוק? אדום, כחול, אדום, אדום, כחול, אדום',
      answer: true,
      hint: 'הלופ הוא אדום, כחול, אדום — והוא חוזר פעמיים.' },
    { id: 'g1-loop-04', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'identify', level: 1,
      pattern: ['עיגול', 'משולש'], repeats: 3,
      sequence: ['עיגול', 'משולש', 'עיגול', 'משולש', 'עיגול', 'משולש'],
      prompt: 'כמה צורות יש בלופ ברצף? עיגול, משולש, עיגול, משולש, עיגול, משולש',
      answer: '2',
      hint: 'הלופ הוא עיגול, משולש — שתי צורות, והוא חוזר שלוש פעמים.' },
    { id: 'g1-loop-05', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'count', level: 2,
      pattern: ['תוף', 'מחיאה', 'מחיאה'], repeats: 2,
      prompt: 'הלופ תוף, מחיאה, מחיאה חוזר 2 פעמים. כמה קולות בסך הכול?',
      answer: '6',
      hint: 'בלופ אחד 3 קולות, ו־3 כפול 2 הם 6.' },
    { id: 'g1-loop-06', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'count', level: 3,
      pattern: ['צעד', 'צעד'], total: 8,
      prompt: 'ברצף של לופים יש 8 צעדים. הלופ הוא צעד, צעד. כמה פעמים חזר הלופ?',
      answer: '4',
      hint: 'בלופ אחד 2 צעדים, ו־8 חלקי 2 הם 4.' },
    { id: 'g1-loop-07', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'missing', level: 1,
      pattern: ['דו', 'רה'],
      sequence: ['דו', 'רה', 'דו', 'רה', 'דו', null],
      prompt: 'איזה צליל חסר בלופ? דו, רה, דו, רה, דו, ?',
      answer: 'רה',
      hint: 'הלופ הוא דו, רה — אחרי דו תמיד בא רה.' },
    { id: 'g1-loop-08', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'missing', level: 2,
      pattern: ['צהוב', 'ירוק'],
      sequence: ['צהוב', 'ירוק', 'צהוב', 'ירוק', 'צהוב', null],
      prompt: 'איזה צבע חסר בלופ? צהוב, ירוק, צהוב, ירוק, צהוב, ?',
      answer: 'ירוק',
      hint: 'הלופ הוא צהוב, ירוק — אחרי צהוב בא ירוק.' },
    { id: 'g1-loop-09', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'complete', level: 2,
      pattern: ['ריבוע', 'עיגול', 'עיגול'],
      sequence: ['ריבוע', 'עיגול', 'עיגול', 'ריבוע', 'עיגול', null],
      prompt: 'איזה צורה משלימה את הלופ? ריבוע, עיגול, עיגול, ריבוע, עיגול, ?',
      answer: 'עיגול',
      hint: 'הלופ הוא ריבוע, עיגול, עיגול — האיבר האחרון הוא עיגול.' },
    { id: 'g1-loop-10', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'complete', level: 3,
      pattern: ['סול', 'מי'],
      sequence: ['סול', 'מי', 'סול', 'מי', 'סול', 'מי', null],
      prompt: 'מה האיבר הבא בלופ? סול, מי, סול, מי, סול, מי, ?',
      answer: 'סול',
      hint: 'הלופ הוא סול, מי — אחרי מי חוזרים להתחלה: סול.' },
    { id: 'g1-loop-11', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'count', level: 1,
      pattern: ['מחיאה', 'צעד'], until: 'מחיאה', untilCount: 3,
      prompt: 'הלופ מחיאה, צעד חוזר עד שנשמעות 3 מחיאות. כמה קולות בסך הכול?',
      answer: '6',
      hint: 'בכל חזרה מחיאה אחת — 3 מחיאות הן 3 חזרות של 2 קולות: 6.' },
    { id: 'g1-loop-12', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'missing', level: 2,
      pattern: ['דו', 'רה', 'מי'],
      sequence: ['דו', 'רה', 'מי', 'דו', null, 'מי'],
      prompt: 'איזה צליל חסר באמצע הלופ? דו, רה, מי, דו, ?, מי. דו, רה או מי?',
      answer: 'רה',
      hint: 'הלופ הוא דו, רה, מי — במקום החמישי חוזרים לאיבר השני: רה.' },
    { id: 'g1-loop-13', grade: 'א', strand: 'numbers', standard: 'G1_LOOPS', skill: 'loops', kind: 'complete', level: 3,
      pattern: ['פעמון', 'תוף'],
      sequence: ['פעמון', 'תוף', 'פעמון', 'תוף', 'פעמון', null],
      prompt: 'מה האיבר במקום השישי? פעמון, תוף, פעמון, תוף, פעמון, ?. פעמון או תוף?',
      answer: 'תוף',
      hint: 'המקומות הזוגיים הם תמיד תוף — והמקום השישי זוגי.' }
  ];

  function getItems() {
    return LOOPS_GRADE1_ITEMS.slice();
  }

  return {
    LOOPS_GRADE1_ITEMS: LOOPS_GRADE1_ITEMS,
    getItems: getItems,
    loopUnit: loopUnit,
    isLoop: isLoop,
    expandLoop: expandLoop,
    countToken: countToken
  };
});
