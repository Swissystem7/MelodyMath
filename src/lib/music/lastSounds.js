// MelodyMath — LastSounds: a way in sound for exercises no family covers.
// After pictureBeats.js, an audit on 28.12.2026 left 34 bank items whose sound
// did nothing for the mathematics. Each one here is written for its own
// question: what is counted, compared or grouped in sound is what the question
// counts, compares or groups. A line is [text the question must contain, note
// for the child, sounds]; the text guards the id, so an item that is reworded
// falls silent instead of playing the wrong thing.
// Four stay without a sound on purpose: ב-geometry-315 (degrees, not in its
// grade), ו-decimals-1120, ו-decimals-1125 and ו-measurement-1176, where any
// sound would only be decoration.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_LAST_SOUNDS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const HIGH = ['drumHigh', 330], LOW = ['drumLow', 120], WOOD = ['woodBar', 392], BELL = ['metalBell', 784], TICK = ['woodClick', 660], PLUCK = ['pluck', 294];

  // A small score: hits(count, voice, worth, group, step), rest(seconds).
  function score() {
    const ev = [];
    let t = 0;
    const s = {
      ev: ev,
      rest: function (x) { t += x; return s; },
      one: function (voice, hz, dur, group, worth, gain, step) { ev.push({ at: t, voice: voice, hz: hz, dur: dur, gain: gain, worth: worth, group: group }); t += step; return s; },
      hits: function (n, v, worth, group, step, gain) { for (let i = 0; i < n; i++) s.one(v[0], v[1], Math.min(0.3, step * 0.8), group, worth, gain || 0.2, step); return s; },
      soft: function (n, group, step) { return s.hits(n, TICK, 0, group, step, 0.06); },
      // tens deep, ones high
      tens: function (n, group, ones) { return s.hits(Math.floor(n / 10), LOW, 10, group, 0.42, 0.26).hits(n % 10, ones || HIGH, 1, group, 0.24); },
      // n beats in groups of `by`, a bell on every full group
      groups: function (n, by, group, step) {
        for (let i = 1; i <= n; i++) { s.hits(1, HIGH, 1, group, step); if (i % by === 0) { s.one(BELL[0], BELL[1], 0.3, 'full', 0, 0.12, 0.3); } }
        return s.rest(0.7);
      },
    };
    return s;
  }
  // Column addition: every column, right to left, each one a step higher.
  function columns(a, b) {
    const s = score(), A = String(a).split('').reverse().map(Number), B = String(b).split('').reverse().map(Number);
    A.forEach(function (d, i) { const hz = 220 * Math.pow(2, i / 6); s.hits(d, ['woodBar', hz], 1, i, 0.2).rest(0.12).hits(B[i], ['pluck', hz], 1, i, 0.2).rest(0.55); });
    return s;
  }
  // The digits of a number, left to right; a zero is one soft tick.
  function digits(n) {
    const s = score(), D = String(n).split('').map(Number);
    D.forEach(function (d, i) { const hz = 220 * Math.pow(2, (D.length - 1 - i) / 6); if (d) s.hits(d, ['woodBar', hz], 1, i, 0.22); else s.soft(1, i, 0.22); s.rest(0.45); });
    return s;
  }
  function tune(s, list, voice, group, step) { list.forEach(function (hz) { s.one(voice, hz, step * 0.8, group, 1, 0.18, step); }); return s; }
  const DO = 262, RE = 294, MI = 330;

  const LIST = {
    'ב-measurement-399': ['השעון מראה 7:30', 'שבעה צלצולים לשעה, ואז חצי סיבוב: שש נקישות של חמש דקות. לאיזו שעה ממשיכים?', function () { return score().hits(7, BELL, 1, 'hour', 0.6).rest(0.4).hits(6, TICK, 5, 'minute', 0.34); }],
    'ב-even_odd-1322': ['0 הוא מספר זוגי', 'שני תופים לסירוגין: קודם 4, אחר כך 2, ואז 0. האם הם מסיימים שווה בכל פעם?', function () { const s = score(); [4, 2, 0].forEach(function (n) { s.one(BELL[0], BELL[1], 0.3, 'start', 0, 0.1, 0.5); for (let i = 0; i < n; i++) s.hits(1, i % 2 ? LOW : HIGH, 1, 'n' + n, 0.4); s.rest(0.8); }); return s; }],
    'א-geometry-1360': ['מסובבים משולש', 'הולכים סביב המשולש, ואז שוב מפינה אחרת. מה השתנה ומה נשאר?', function () { const s = score(), side = [0.8, 0.5, 0.3]; [0, 1].forEach(function (from) { for (let i = 0; i < 3; i++) { s.hits(1, HIGH, 1, from, 0.2).rest(side[(i + from) % 3]); } s.rest(0.9); }); return s; }],
    'ג-data-1365': ['אותה טבלת צלילים', 'שני שירים עם אותם צלילים: 2 דו, 1 רה, 2 מי. האם הם נשמעים אותו דבר?', function () { const s = tune(score(), [DO, DO, RE, MI, MI], 'organ', 0, 0.4).rest(0.9); return tune(s, [MI, DO, MI, RE, DO], 'organ', 1, 0.4); }],
    'ג-geometry-1366': ['זרועות באורך שונה', 'נקישה לכל 10 מעלות. בפעם השנייה הצליל ארוך כמו הזרוע. האם יש יותר נקישות?', function () { const s = score(); [0.1, 0.45].forEach(function (d, g) { for (let i = 0; i < 3; i++) s.one('pluck', 294, d, g, 10, 0.2, 0.55); s.rest(0.9); }); return s; }],
    'ד-geometry-1369': ['שני ישרים באלכסון', 'שתי מנגינות עולות יחד, תמיד באותו מרחק. האם הן נפגשות?', function () { const s = score(); for (let i = 0; i < 8; i++) { const hz = 220 * Math.pow(2, i / 12); s.one('organ', hz, 0.3, 0, 1, 0.14, 0).one('organ', hz * 1.5, 0.3, 1, 1, 0.12, 0.36); } return s; }],
    'ד-measurement-429': ['ימים יש בשנה', 'שנים־עשר חודשים, חודש אחרי חודש. מכה עמוקה היא 10 ימים, ומכה גבוהה היא יום אחד.', function () { const s = score(); [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].forEach(function (d, i) { s.tens(d, i).rest(0.4); }); return s; }],
    'ד-measurement-1343': ['3,000 מ״ל', 'כל פַּעֲמָה היא 100 מ״ל, ופעמון אחרי כל ליטר מלא. כמה פעמונים?', function () { return score().groups(30, 10, 'ml', 0.24); }],
    'ד-addition-873': ['486,750 + 513,250', 'טור אחרי טור, מימין לשמאל. כשיש עשר פְעָמוֹת בטור, אחת עוברת הלאה.', function () { return columns(486750, 513250); }],
    'ה-addition-956': ['356,478 + 287,615', 'טור אחרי טור, מימין לשמאל. כשיש עשר פְעָמוֹת בטור, אחת עוברת הלאה.', function () { return columns(356478, 287615); }],
    'ד-geometry-923': ['5, 4 ו־2 ס״מ', 'שישה צדדים, וכל צד מתנגן פעמיים. מכה עמוקה היא 10 משבצות, גבוהה היא משבצת אחת.', function () { const s = score(); [20, 10, 8].forEach(function (f, i) { s.tens(f, i).rest(0.35).tens(f, i).rest(0.8); }); return s; }],
    'ה-place_value-951': ['27,000,000', 'ספרה אחרי ספרה, משמאל. כל מקום נמוך מהקודם, ואפס הוא נקישה חלשה. באיזה מקום ה־7?', function () { return digits(27000000); }],
    'ה-subtraction-959': ['4,000 − 2,397', 'שני צלילים יורדים יחד צעד אחד, והמרחק ביניהם נשאר. כך גם בחיסור.', function () { const s = score(), one = Math.pow(2, -1 / 12); [1, one].forEach(function (k, g) { s.one('organ', 294 * k, 0.8, g, 1, 0.16, 0).one('organ', 494 * k, 0.8, g, 1, 0.14, 1.3); }); return s; }],
    'ה-division-968': ['2,000 ביצים בתבניות של 30', 'כל 100 ביצים: שלוש תבניות, ונקישה ל־10 שנשארו. שלוש נקישות כאלה הן עוד תבנית.', function () { const s = score(); for (let i = 0; i < 20; i++) s.hits(3, HIGH, 30, 'tray', 0.17).hits(1, TICK, 10, 'left', 0.17, 0.16).rest(0.12); return s; }],
    'ה-division-969': ['1,000 ב־7', 'מורידים 700, ואז 70 ארבע פעמים. ה־20 שנשארו בקבוצות של 7: כמה בסוף בלי פעמון?', function () { return score().hits(1, LOW, 700, 'off', 0.7, 0.3).hits(4, WOOD, 70, 'off', 0.4).rest(0.5).groups(20, 7, 'rest', 0.3); }],
    'ה-division-974': ['42,187 : 150', 'אותה תיבה, פעם ב־3 חלקים שווים ופעם ב־5. מתי כל חלק ארוך יותר?', function () { const s = score(); [3, 5].forEach(function (n) { for (let i = 0; i < n; i++) s.one('reed', 330, 3 / n * 0.85, 'by' + n, 1, 0.16, 3 / n); s.rest(0.8); }); return s; }],
    'ה-fractions-1000': ['2/3 מספר של 150', 'רונית: 15 פְעָמוֹת הן כל הספר. אלון: 12 פְעָמוֹת הן כל הספר. חזקה: עמודים שנקראו. חלשה: עמודים שנשארו.', function () { return score().hits(10, HIGH, 10, 'r', 0.28).soft(5, 'r-left', 0.28).rest(0.8).hits(9, WOOD, 10, 'a', 0.28).soft(3, 'a-left', 0.28); }],
    'ה-multiplication-1234': ['3,980 × 21', 'קודם 80,000: עשרים צלילים של 4,000. אחר כך 21 צלילים, כל אחד קצת קצר יותר. מי נמשך יותר?', function () { const s = score(); s.hits(20, LOW, 4000, 'round', 0.25).rest(0.9); return s.hits(21, HIGH, 3980, 'exact', 0.25 * 0.995); }],
    'ה-division-1330': ['97 הוא מספר ראשוני', 'מורידים 90 ושומעים 7 בזוגות, בשלשות ובחמישיות. אחר כך מורידים 70 ושומעים 27 בשביעיות. נגמר בפעמון?', function () { return score().groups(7, 2, 'by2', 0.24).groups(7, 3, 'by3', 0.24).groups(7, 5, 'by5', 0.24).groups(27, 7, 'by7', 0.24); }],
    'ו-place_value-1071': ['כמה ספרות שונות', 'ספרה אחרי ספרה, מאפס, כל אחת גבוהה יותר. הפעמון: נגמרו הספרות וחוזרים ל־0 עם 1 משמאל.', function () { const s = score(); for (let i = 0; i < 10; i++) s.one('woodBar', 220 * Math.pow(2, i / 12), 0.28, 'digit', 1, 0.2, 0.4); return s.one(BELL[0], BELL[1], 0.5, 'next', 0, 0.16, 0.6); }],
    'ו-division-1082': ['המספר הגדול ביותר', 'חמש ספרות, וספרה גדולה היא צליל גבוה. מספר גדול יורד מהגבוה לנמוך. באיזה צליל מסיימים?', function () { return tune(score(), [9, 8, 5, 2, 0].map(function (d) { return 220 * Math.pow(2, d / 12); }), 'woodBar', 'digit', 0.5); }],
    'ו-division-1083': ['המספר הקטן ביותר', 'חמש ספרות, וספרה גדולה היא צליל גבוה. מספר קטן עולה מהנמוך לגבוה. באיזה צליל מסיימים?', function () { return tune(score(), [0, 2, 5, 8, 9].map(function (d) { return 220 * Math.pow(2, d / 12); }), 'woodBar', 'digit', 0.5); }],
    'ו-fractions-1099': ['2 ו־1/2 מ׳', '5 שורות של חצי מטר, ובכל שורה 6 חמישיות. כל 10 חלקים הם מ״ר אחד, ואז פעמון.', function () { return score().groups(30, 10, 'part', 0.24); }],
    'ו-percent-1136': ['10 מהם מנגנים', '25 פְעָמוֹת, אחת לכל תלמיד. החזקות מנגנים. כל פַּעֲמָה היא 4 אחוזים.', function () { return score().hits(10, HIGH, 4, 'in', 0.26).soft(15, 'out', 0.26); }],
    'ו-percent-1137': ['40 מ׳ על 75 מ׳', 'כל פַּעֲמָה היא 100 מ״ר. החזקות דשא, החלשות שאר המגרש. איזה חלק מהכול חזק?', function () { return score().hits(12, HIGH, 100, 'in', 0.24).soft(18, 'out', 0.24); }],
    'ו-percent-1141': ['ב־20% ומקטינים', 'זה המלבן המקורי: 4 שורות של 10. הוסיפו 20% לכל שורה, והורידו שורה אחת.', function () { const s = score(); for (let i = 0; i < 4; i++) s.hits(1, LOW, 1, i, 0.22).hits(9, HIGH, 1, i, 0.18).rest(0.4); return s; }],
    'ו-geometry-1165': ['ממקבילית שבסיסה 8', 'קודם המקבילית: 5 שורות של 8. אחר כך 3 שורות של 8, ורק החצי החזק הוא המשולש.', function () { const s = score(); for (let i = 0; i < 5; i++) s.hits(8, HIGH, 1, 'par', 0.17).rest(0.25); s.rest(0.6); for (let i = 0; i < 3; i++) s.hits(4, WOOD, 1, 'tri', 0.17).soft(4, 'half', 0.17).rest(0.25); return s; }],
    'ו-geometry-1166': ['ממלבן של 12', 'קודם המלבן: 8 שורות של 12, עשר ועוד 2. אחר כך 4 שורות של 6: החצי החזק יורד.', function () { const s = score(); for (let i = 0; i < 8; i++) s.tens(12, 'rect').rest(0.2); s.rest(0.6); for (let i = 0; i < 4; i++) s.hits(3, WOOD, 1, 'tri', 0.19).soft(3, 'half', 0.19).rest(0.25); return s; }],
    'ו-measurement-1171': ['1.5 מ׳, 2 מ׳', 'ממלאים בקוביות של חצי מטר: 4 שורות של 3. בכל מ״ק יש 8 קוביות כאלה.', function () { const s = score(); for (let i = 0; i < 4; i++) s.hits(3, HIGH, 1, 'cube', 0.26).rest(0.3); return s; }],
    'ו-measurement-1172': ['13 קוביות', '13 קוביות בשורות של 2, ואז בשורות של 3. פעמון אחרי כל שורה מלאה. האם נשאר אחד לבד?', function () { return score().groups(13, 2, 'by2', 0.24).groups(13, 3, 'by3', 0.24); }],
  };

  // Not named specForItem: pictureBeats.js is the one that owns and plays these.
  function soundFor(item) {
    const x = item && !item.noMusic && LIST[item.id];
    if (!x || String(item.prompt).indexOf(x[0]) < 0) return null;
    return { kind: 'last', note: x[1], events: x[2]().ev };
  }
  return { IDS: Object.keys(LIST), soundFor: soundFor };
});
