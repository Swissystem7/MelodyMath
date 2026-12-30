// MelodyMath — which exercises belong to the programme in force THIS school year.
//
// תשפ"ז: א׳–ג׳ learn by the new programme, ד׳–ו׳ still by the 2006 one (the
// Ministry's notice is quoted in oldProgram.js). Every exercise is linked to
// the new programme in curriculum.js; this file adds the year's answer:
//   now     — in force for this grade this year;
//   earlier — 2006 teaches it in a lower grade, so here it is review;
//   later   — 2006 teaches it in a higher grade, so the class has not met it;
//   newOnly — not found in the 2006 documents: «לפי התוכנית החדשה» only;
//   other   — א׳–ב׳: the new programme places it in another grade, or does not name it.
// It marks, it never hides or removes: what to do with the marked ones is the
// owner's decision. Checked against the documents on 28.12.2026. When a grade
// moves to the new programme, take its letter out of OLD_GRADES.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_PROGRAM_YEAR = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const YEAR = 'תשפ״ז', CHECKED = '28.12.2026', OLD_GRADES = ['ד', 'ה', 'ו'];
  const HE = {
    now: 'חומר של השנה',
    earlier: 'חזרה, בתוכנית 2006 נלמד בכיתה נמוכה יותר',
    later: 'הקדמה, בתוכנית 2006 נלמד בכיתה גבוהה יותר',
    newOnly: 'לפי התוכנית החדשה',
    other: 'לא נמצא בתוכנית של הכיתה הזאת',
  };
  // Whole standards. A standard that is not here is `now`.
  const BY_STANDARD = {
    'א': {
      'זיהוי זווית ישרה': ['other', 'זווית ישרה מופיעה בתוכנית של כיתה ב׳'],
      'שאלת מילים — השוואה בין שתי כמויות': ['other', 'ב׳: «מתווספות בכיתה ב׳ שאלות מסוג "השוואה" בחיבור ובחיסור»'],
    },
    'ד': {
      'המרת יחידות — אורך, משקל ונפח': ['earlier', 'ג׳: מעבר בין יחידות האורך'],
      'ישרים מקבילים וישרים מאונכים': ['earlier', 'ג׳: ישרים מקבילים'],
      'משוואות ואי־שוויונות — שני צדדים שווים, או צד אחד גדול יותר': ['earlier', 'ג׳: פתירת משוואות פשוטות'],
      'קריאת דיאגרמת עוגה': ['newOnly', ''],
    },
    'ה': {
      'מחלקים, מספרים ראשוניים ופריקים': ['earlier', 'ד׳: מספרים ראשוניים ופריקים'],
      'מספרים ראשוניים ופריקים, פירוק לגורמים, סימני התחלקות': ['earlier', 'ד׳: מספרים ראשוניים ופריקים'],
      'פירמידות ומנסרות ישרות — פאות, מקצועות, קודקודים ופריסות': ['later', 'ו׳: הכרת המנסרה הישרה והפירמידה'],
      'קריאת דיאגרמת עוגה': ['newOnly', ''],
      'קריאת פיקטוגרם': ['newOnly', ''],
    },
    'ו': {
      'תכונות המספרים הטבעיים — התחלקות, ראשוניים וזוגיות': ['earlier', 'ד׳: מספרים ראשוניים ופריקים'],
      'השיטה העשרונית מול שיטת הא״ב והשיטה הרומית': ['earlier', 'ד׳: שיטת האלף-בית'],
      'אומדן תוצאות תרגילים במספרים טבעיים': ['earlier', 'ה׳: אומדן תוצאות של פעולות'],
      'זווית חדה, ישרה, קהה ושטוחה': ['earlier', 'ג׳: מיון זוויות'],
      'מיון מצולעים לפי מספר צלעות וקודקודים': ['earlier', 'ד׳: מצולעים, אלכסון'],
      'ממוצע — סכום הערכים חלקי מספרם': ['earlier', 'ה׳: חישוב ממוצע'],
      'ממוצע — משמעות, דרכים ותכונות': ['earlier', 'ה׳: תכונות הממוצע'],
      'שטח והיקף של מצולע המורכב ממלבנים': ['earlier', 'ה׳: מציאת שטח והיקף של צורות מורכבות'],
      'שטח והיקף של מצולע המורכב ממשולשים וממקביליות': ['earlier', 'ה׳: מציאת שטח והיקף של צורות מורכבות'],
    },
  };
  // Inside a standard, by what the question asks.
  const BY_PROMPT = {
    'ב': [
      [/אגורות/, 'other', 'אגורות מופיעות בתוכנית של כיתה ג׳'],
      [/לכמה מעלות/, 'other', 'מעלות לא מופיעות בתוכנית של כיתה ב׳'],
    ],
    'ד': [
      [/מ״ל/, 'now', 'ד׳: יחידות הנפח ליטר ומיליליטר'],
      [/טרפז\?$|זוויותיו אינן ישרות/, 'later', 'ה׳: מיון מרובעים', 'מיון מרובעים'],
      [/ק״ג|גרם/, 'earlier', 'ג׳: היחידות גרם, קילוגרם וטונה', 'משקל ונפח'],
    ],
    'ה': [
      [/שכיח(?:ים|\?|$)/, 'later', 'ו׳: השכיח, השכיח לעומת הממוצע', 'שכיחות, טבלת'],
      [/ [×:] 1(?:0|00|,000) = \?$/, 'later', 'ו׳: כפל שברים עשרוניים', 'שברים עשרוניים'],
    ],
    'ו': [
      [/בשיטה הרומית/, 'earlier', 'ה׳: השיטה הרומית, למתקדמים'], // 2006, grade ה, p. 108: «כדוגמה לשיטת כתיבה שונה למספרים תובא השיטה הרומית»
      [/במעגל הקווינטות 12|במעגל הקווינטות\. כמה מעלות|חצי סיבוב\. כמה מעלות|הם 150 מעלות/, 'newOnly', ''],
      [/היקף המעגל [\d.]+ ס״מ\. מה ה(?:רדיוס|קוטר)/, 'newOnly', ''], // 2006: «תידרש רק מציאת ההיקף על פי הרדיוס או על פי הקוטר»
      [/לגזרה זווית|שני רדיוסים לקשת|החלק של המעגל שבין/, 'newOnly', ''],
      [/עוגה|פיקטוגרם/, 'newOnly', ''],
    ],
  };

  function yearOf(item) {
    if (!item || !item.grade) return null;
    const std = String(item.standard || ''), p = String(item.prompt || '').trim() + (item.widget === 'pie' ? ' עוגה' : '');
    const hit = (BY_PROMPT[item.grade] || []).find(function (r) { return r[0].test(p) && (!r[3] || std.indexOf(r[3]) >= 0); });
    const s = hit ? [hit[1], hit[2]] : (BY_STANDARD[item.grade] || {})[std] || ['now', ''];
    return { status: s[0], he: HE[s[0]], where: s[1], year: YEAR, checked: CHECKED, programme: OLD_GRADES.indexOf(item.grade) >= 0 ? '2006' : '2023' };
  }
  function countsFor(items) {
    const c = { now: 0, earlier: 0, later: 0, newOnly: 0, other: 0 };
    (items || []).forEach(function (it) { const y = yearOf(it); if (y) c[y.status] += 1; });
    return c;
  }
  // One line for a teacher under a topic; empty when all of it is this year's material.
  function lineFor(items) {
    const c = countsFor(items), total = c.now + c.earlier + c.later + c.newOnly + c.other;
    const parts = ['earlier', 'later', 'newOnly', 'other'].filter(function (k) { return c[k]; })
      .map(function (k) { return HE[k] + (c[k] === total ? '' : ' (' + c[k] + ' מתוך ' + total + ' תרגילים)'); });
    return parts.length ? 'בשנת ' + YEAR + ': ' + parts.join(' · ') : '';
  }
  return { YEAR: YEAR, CHECKED: CHECKED, OLD_GRADES: OLD_GRADES, HE: HE, yearOf: yearOf, countsFor: countsFor, lineFor: lineFor };
});
