// MelodyMath — Grade 3 Loops Set (Issue #1195, grade-ג׳ sibling of the
// grade-2 set in loopsGrade2.js and the grade-1 set in loopsGrade1.js).
// A loop is a short pattern of sounds, shapes or colours that repeats
// exactly. Ten items in the same schema as the existing exercise sets
// (id / grade / strand / standard / skill / level / prompt / hint /
// answer, plus the set's own data fields): identifying a loop, a loop
// with a stop condition, cumulative counting across repetitions,
// finding the missing element of a sequence, and completing a
// sequence. Grade-ג׳ sized: units of three to five.
// Answers are strings or booleans only — the union the receiving code
// accepts since #1193/#1194 — and no answer is a float.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_LOOPS_GRADE3 = api;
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

  const LOOPS_GRADE3_ITEMS = [
    { id: 'g3-loop-01', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'identify', level: 1,
      pattern: ['תוף', 'מחיאה', 'פעמון', 'מחיאה'], repeats: 2,
      sequence: ['תוף', 'מחיאה', 'פעמון', 'מחיאה', 'תוף', 'מחיאה', 'פעמון', 'מחיאה'],
      prompt: 'האם הרצף הוא לופ שחוזר בדיוק? תוף, מחיאה, פעמון, מחיאה, תוף, מחיאה, פעמון, מחיאה (כן/לא)',
      answer: 'כן',
      hint: 'אותה רביעייה חוזרת פעמיים: תוף, מחיאה, פעמון, מחיאה.' },
    { id: 'g3-loop-02', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'identify', level: 2,
      pattern: ['חליל', 'חליל', 'תוף'], repeats: 2,
      sequence: ['חליל', 'חליל', 'תוף', 'חליל', 'תוף', 'תוף'],
      prompt: 'האם הרצף הוא לופ שחוזר בדיוק? חליל, חליל, תוף, חליל, תוף, תוף (כן/לא)',
      answer: 'לא',
      hint: 'בחזרה השנייה התוף והחליל התחלפו — זה לא אותו לופ.' },
    { id: 'g3-loop-03', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'identify', level: 3,
      pattern: ['מחיאה', 'תוף', 'מחיאה', 'צעד'], until: 'צלצול',
      sequence: ['מחיאה', 'תוף', 'מחיאה', 'צעד', 'מחיאה', 'צלצול'],
      prompt: 'נעצר בצלצול: האם הרצף לפי הכלל? מחיאה, תוף, מחיאה, צעד, מחיאה, צלצול (כן/לא)',
      answer: 'כן',
      hint: 'מחזור אחד מלא, ובשני נשמעה מחיאה אחת ואז הצלצול עצר את הלופ.' },
    { id: 'g3-loop-04', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'count', level: 2,
      pattern: ['תוף', 'מחיאה', 'תוף', 'פעמון'], token: 'תוף', repeats: 3,
      prompt: 'הלופ תוף, מחיאה, תוף, פעמון חוזר 3 פעמים. כמה תופים בסך הכול?',
      answer: '6',
      hint: 'בכל לופ 2 תופים, ו־2 כפול 3 הם 6.' },
    { id: 'g3-loop-05', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'count', level: 3,
      pattern: ['מחיאה', 'תוף', 'מחיאה'], until: 'מחיאה', untilCount: 4,
      prompt: 'הלופ מחיאה, תוף, מחיאה חוזר עד שנשמעות 4 מחיאות. כמה צלילים בסך הכול?',
      answer: '6',
      hint: 'בכל לופ 2 מחיאות: 4 מחיאות הן 2 לופים, ו־2 כפול 3 הם 6.' },
    { id: 'g3-loop-06', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'count', level: 2,
      pattern: ['צעד', 'קפיצה', 'צעד'], total: 15,
      prompt: 'ברצף של לופים יש 15 צלילים. הלופ הוא צעד, קפיצה, צעד. כמה פעמים חזר?',
      answer: '5',
      hint: 'בלופ אחד 3 צלילים, ו־15 חלקי 3 הם 5.' },
    { id: 'g3-loop-07', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'missing', level: 1,
      pattern: ['דו', 'רה', 'מי', 'רה'],
      sequence: ['דו', 'רה', 'מי', 'רה', 'דו', null, 'מי', 'רה'],
      prompt: 'איזה צליל חסר? דו, רה, מי, רה, דו, ?, מי, רה. דו, רה או מי?',
      answer: 'רה',
      hint: 'הלופ הוא דו, רה, מי, רה — האיבר השני בכל מחזור הוא רה.' },
    { id: 'g3-loop-08', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'missing', level: 3,
      pattern: ['משולש', 'ריבוע', 'עיגול'],
      sequence: ['משולש', 'ריבוע', 'עיגול', 'משולש', null, 'עיגול', 'משולש', 'ריבוע'],
      prompt: 'איזה צורה חסרה? משולש, ריבוע, עיגול, משולש, ?, עיגול, משולש, ריבוע. משולש, ריבוע או עיגול?',
      answer: 'ריבוע',
      hint: 'הלופ הוא משולש, ריבוע, עיגול — אחרי משולש תמיד בא ריבוע.' },
    { id: 'g3-loop-09', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'complete', level: 3,
      pattern: ['סול', 'לה', 'סול', 'מי', 'לה'],
      sequence: ['סול', 'לה', 'סול', 'מי', 'לה', 'סול', 'לה', null],
      prompt: 'מה האיבר הבא? סול, לה, סול, מי, לה, סול, לה, ?. סול, לה או מי?',
      answer: 'סול',
      hint: 'הלופ הוא סול, לה, סול, מי, לה — האיבר השלישי בכל מחזור הוא סול.' },
    { id: 'g3-loop-10', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'complete', level: 2,
      pattern: ['גבוה', 'נמוך', 'נמוך', 'גבוה', 'אמצע'],
      sequence: ['גבוה', 'נמוך', 'נמוך', 'גבוה', 'אמצע', 'גבוה', null],
      prompt: 'איזה צליל משלים? גבוה, נמוך, נמוך, גבוה, אמצע, גבוה, ?. גבוה, נמוך או אמצע?',
      answer: 'נמוך',
      hint: 'הלופ הוא גבוה, נמוך, נמוך, גבוה, אמצע — אחרי גבוה בא נמוך.' },
    { id: 'g3-loop-11', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'identify', level: 1,
      pattern: ['חליל', 'תוף', 'פעמון'], repeats: 2,
      sequence: ['חליל', 'תוף', 'פעמון', 'חליל', 'תוף', 'פעמון'],
      prompt: 'האם הלופ ברצף הוא חליל, תוף, פעמון? חליל, תוף, פעמון, חליל, תוף, פעמון (כן/לא)',
      answer: 'כן',
      hint: 'הלופ הוא חליל, תוף, פעמון — והוא חוזר פעמיים בדיוק.' },
    { id: 'g3-loop-12', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'complete', level: 2,
      pattern: ['צעד', 'קפיצה', 'צעד'],
      sequence: ['צעד', 'קפיצה', 'צעד', 'צעד', 'קפיצה', 'צעד', 'צעד', null],
      prompt: 'מה האיבר השמיני? צעד, קפיצה, צעד, צעד, קפיצה, צעד, צעד, ?. צעד, קפיצה או רקיעה?',
      answer: 'קפיצה',
      hint: 'הלופ הוא צעד, קפיצה, צעד — המקום השמיני הוא האיבר השני של הלופ: קפיצה.' },
    { id: 'g3-loop-13', grade: 'ג', strand: 'numbers', standard: 'G3_LOOPS', skill: 'loops', kind: 'count', level: 3,
      pattern: ['תוף', 'צעד', 'מחיאה', 'צעד', 'פעמון'], until: 'פעמון', untilCount: 3,
      prompt: 'הלופ תוף, צעד, מחיאה, צעד, פעמון חוזר עד שנשמעים 3 פעמונים. כמה צלילים בסך הכול?',
      answer: '15',
      hint: 'בכל חזרה פעמון אחד — 3 פעמונים הם 3 חזרות של 5 צלילים: 15.' }
  ];

  function getItems() {
    return LOOPS_GRADE3_ITEMS.slice();
  }

  return {
    LOOPS_GRADE3_ITEMS: LOOPS_GRADE3_ITEMS,
    getItems: getItems,
    loopUnit: loopUnit,
    isLoop: isLoop,
    expandLoop: expandLoop,
    countToken: countToken
  };
});
