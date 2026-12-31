// MelodyMath — Grade 4 Loops Set (Issue #1195, grade-ד׳ sibling of the
// grade-3 set in loopsGrade3.js).
// A loop is a short pattern of sounds, shapes or colours that repeats
// exactly. Ten items in the same schema as the existing exercise sets
// (id / grade / strand / standard / skill / level / prompt / hint /
// answer, plus the set's own data fields): identifying a loop, a loop
// with a stop condition, cumulative counting across repetitions with
// larger counts, finding the missing element of a sequence, and
// completing a sequence. Grade-ד׳ sized: units of three to five.
// Answers are strings only — the union the receiving code accepts
// since #1193/#1194 — and no answer is a float. The identify items
// answer 'כן'/'לא', so SongHome answers them by options, not typing.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_LOOPS_GRADE4 = api;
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

  const LOOPS_GRADE4_ITEMS = [
    { id: 'g4-loop-01', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'identify', level: 1,
      pattern: ['תוף', 'תוף', 'מחיאה', 'פעמון'], repeats: 2,
      sequence: ['תוף', 'תוף', 'מחיאה', 'פעמון', 'תוף', 'תוף', 'מחיאה', 'פעמון'],
      prompt: 'האם הרצף הוא לופ שחוזר בדיוק? תוף, תוף, מחיאה, פעמון, תוף, תוף, מחיאה, פעמון (כן/לא)',
      answer: 'כן',
      hint: 'אותה רביעייה חוזרת פעמיים: תוף, תוף, מחיאה, פעמון.' },
    { id: 'g4-loop-02', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'identify', level: 2,
      pattern: ['חליל', 'תוף', 'חליל', 'מחיאה'], repeats: 2,
      sequence: ['חליל', 'תוף', 'חליל', 'מחיאה', 'חליל', 'תוף', 'מחיאה', 'חליל'],
      prompt: 'האם הרצף הוא לופ שחוזר בדיוק? חליל, תוף, חליל, מחיאה, חליל, תוף, מחיאה, חליל (כן/לא)',
      answer: 'לא',
      hint: 'בחזרה השנייה שני האיברים האחרונים התחלפו — זה לא אותו לופ.' },
    { id: 'g4-loop-03', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'identify', level: 3,
      pattern: ['מחיאה', 'צעד', 'מחיאה', 'תוף', 'צעד'], until: 'צלצול',
      sequence: ['מחיאה', 'צעד', 'מחיאה', 'תוף', 'צעד', 'מחיאה', 'צעד', 'צלצול'],
      prompt: 'נעצר בצלצול: האם הרצף לפי הכלל? מחיאה, צעד, מחיאה, תוף, צעד, מחיאה, צעד, צלצול (כן/לא)',
      answer: 'כן',
      hint: 'מחזור אחד מלא, ובשני נשמעו שני איברים ואז הצלצול עצר את הלופ.' },
    { id: 'g4-loop-04', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'count', level: 2,
      pattern: ['פעמון', 'תוף', 'פעמון', 'מחיאה'], token: 'פעמון', repeats: 4,
      prompt: 'הלופ פעמון, תוף, פעמון, מחיאה חוזר 4 פעמים. כמה פעמונים בסך הכול?',
      answer: '8',
      hint: 'בכל לופ 2 פעמונים, ו־2 כפול 4 הם 8.' },
    { id: 'g4-loop-05', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'count', level: 3,
      pattern: ['תוף', 'מחיאה', 'תוף', 'מחיאה', 'רקיעה'], until: 'מחיאה', untilCount: 6,
      prompt: 'הלופ תוף, מחיאה, תוף, מחיאה, רקיעה חוזר עד שנשמעות 6 מחיאות. כמה צלילים?',
      answer: '15',
      hint: 'בכל לופ 2 מחיאות: 6 מחיאות הן 3 לופים, ו־3 כפול 5 הם 15.' },
    { id: 'g4-loop-06', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'count', level: 2,
      pattern: ['קפיצה', 'צעד', 'צעד', 'מחיאה'], total: 24,
      prompt: 'ברצף של לופים יש 24 צלילים. הלופ הוא קפיצה, צעד, צעד, מחיאה. כמה פעמים חזר?',
      answer: '6',
      hint: 'בלופ אחד 4 צלילים, ו־24 חלקי 4 הם 6.' },
    { id: 'g4-loop-07', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'missing', level: 1,
      pattern: ['דו', 'מי', 'סול', 'מי'],
      sequence: ['דו', 'מי', 'סול', 'מי', 'דו', null, 'סול', 'מי'],
      prompt: 'איזה צליל חסר? דו, מי, סול, מי, דו, ?, סול, מי. דו, מי או סול?',
      answer: 'מי',
      hint: 'הלופ הוא דו, מי, סול, מי — האיבר השני בכל מחזור הוא מי.' },
    { id: 'g4-loop-08', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'missing', level: 3,
      pattern: ['אדום', 'כחול', 'כחול', 'ירוק'],
      sequence: ['אדום', 'כחול', 'כחול', 'ירוק', 'אדום', 'כחול', null, 'ירוק'],
      prompt: 'איזה צבע חסר? אדום, כחול, כחול, ירוק, אדום, כחול, ?, ירוק. אדום, כחול או ירוק?',
      answer: 'כחול',
      hint: 'הלופ הוא אדום, כחול, כחול, ירוק — האיבר השלישי בכל מחזור הוא כחול.' },
    { id: 'g4-loop-09', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'complete', level: 3,
      pattern: ['לה', 'סול', 'לה', 'מי', 'סול'],
      sequence: ['לה', 'סול', 'לה', 'מי', 'סול', 'לה', 'סול', 'לה', null],
      prompt: 'מה הבא? לה, סול, לה, מי, סול, לה, סול, לה, ?. לה, סול או מי?',
      answer: 'מי',
      hint: 'הלופ הוא לה, סול, לה, מי, סול — האיבר הרביעי בכל מחזור הוא מי.' },
    { id: 'g4-loop-10', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'complete', level: 2,
      pattern: ['גבוה', 'אמצע', 'נמוך', 'אמצע'],
      sequence: ['גבוה', 'אמצע', 'נמוך', 'אמצע', 'גבוה', 'אמצע', null],
      prompt: 'איזה צליל משלים? גבוה, אמצע, נמוך, אמצע, גבוה, אמצע, ?. גבוה, אמצע או נמוך?',
      answer: 'נמוך',
      hint: 'הלופ הוא גבוה, אמצע, נמוך, אמצע — אחרי אמצע השני בא נמוך.' },
    { id: 'g4-loop-11', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'identify', level: 1,
      pattern: ['חליל', 'תוף', 'פעמון'], repeats: 2,
      sequence: ['חליל', 'תוף', 'פעמון', 'חליל', 'מחיאה', 'פעמון'],
      prompt: 'האם הלופ ברצף הוא חליל, תוף, פעמון? חליל, תוף, פעמון, חליל, מחיאה, פעמון (כן/לא)',
      answer: 'לא',
      hint: 'בחזרה השנייה יש מחיאה במקום תוף — הרצף לא חוזר בדיוק.' },
    { id: 'g4-loop-12', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'missing', level: 2,
      pattern: ['אדום', 'כחול', 'כחול', 'ירוק'],
      sequence: ['אדום', 'כחול', 'כחול', 'ירוק', 'אדום', null, 'כחול', 'ירוק'],
      prompt: 'איזה צבע חסר? אדום, כחול, כחול, ירוק, אדום, ?, כחול, ירוק. אדום, כחול או ירוק?',
      answer: 'כחול',
      hint: 'הלופ הוא אדום, כחול, כחול, ירוק — המקום השישי הוא האיבר השני: כחול.' },
    { id: 'g4-loop-13', grade: 'ד', strand: 'numbers', standard: 'G4_LOOPS', skill: 'loops', kind: 'complete', level: 3,
      pattern: ['גבוה', 'נמוך', 'אמצע'],
      sequence: ['גבוה', 'נמוך', 'אמצע', 'גבוה', 'נמוך', 'אמצע', 'גבוה', null],
      prompt: 'מה האיבר השמיני? גבוה, נמוך, אמצע, גבוה, נמוך, אמצע, גבוה, ?. גבוה, נמוך או אמצע?',
      answer: 'נמוך',
      hint: 'הלופ הוא גבוה, נמוך, אמצע — המקום השמיני הוא האיבר השני: נמוך.' }
  ];

  function getItems() {
    return LOOPS_GRADE4_ITEMS.slice();
  }

  return {
    LOOPS_GRADE4_ITEMS: LOOPS_GRADE4_ITEMS,
    getItems: getItems,
    loopUnit: loopUnit,
    isLoop: isLoop,
    expandLoop: expandLoop,
    countToken: countToken
  };
});
