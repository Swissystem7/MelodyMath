// MelodyMath — grade א׳: learning every bank standard THROUGH music (#591).
//
// The grade א׳ items themselves still live in banks.js (ids are RAW indexes,
// so they stay there); this file only adds the music side, in the shape
// banks.js already reads for grade ו׳ (curriculum/grade6.js): `sources` =
// the research behind the ways, `music` = ways per bank standard, one per
// level. It has no `rows`, so curriculum.js leaves the official matrix of
// grade א׳ alone. Pages load it before banks.js.
//
// Evidence labels follow the research map pasted on #591 (23.10.2026):
// D = part of an evaluated maths-learning intervention (a package of
// activities, not this one alone), R = a reputable instructional source
// supports the connection, A = an adaptation of a documented music–maths
// relationship whose effect on this topic was not tested on its own.
// Nothing here claims more than its label. Azaryahu 2020 evaluated MusiMath
// on fractions, so in grade א׳ (no fractions) every way citing it is A. Items
// whose prompt already plays sound (counted beats, the g1 widgets) are music
// activities and take no way.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_GRADE1 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  // Same ids and values as in grade6.js, so one id means one source everywhere.
  const sources = {
    azaryahu2020: ['Azaryahu et al. 2020 — MusiMath and Academic Music', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7378943/'],
    interplay2024: ['Interplay between music and mathematics (Humanit. Soc. Sci. Commun., 2024)', 'https://www.nature.com/articles/s41599-024-03631-z'],
    kcConnections: ['Kennedy Center — Connections: Math and Music', 'https://www.kennedy-center.org/education/resources-for-educators/classroom-resources/media-and-interactives/media/music/connections/connections/math--music/'],
    kcMath: ['Kennedy Center — math collection', 'https://www.kennedy-center.org/education/resources-for-educators/classroom-resources/collections/collections/math/'],
    kcPractice: ['Kennedy Center — Arts Integration in Practice: Math', 'https://www.kennedy-center.org/education/resources-for-educators/classroom-resources/articles-and-how-tos/articles/collections/arts-integration-resources/arts-integration-in-practice-math/'],
    kcLessons: ['Kennedy Center — lessons and activities', 'https://www.kennedy-center.org/education/resources-for-educators/classroom-resources/lessons-and-activities/'],
    wnetMathInMusic: ['WNET/THIRTEEN — Get the Math: Math in Music', 'https://www.thirteen.org/get-the-math/teachers/teachers-math-in-music-activities/76/'],
    palmPipes: ['Exploratorium — Palm Pipes', 'https://www.exploratorium.edu/snacks/palm-pipes'],
    ncssm: ['NCSSM — mathematics and musical composition', 'https://www.ncssm.edu/stories/hands-on-activities-illustrate-connection-between-mathematics-and-music'],
    preshall: ['Preservation Hall Foundation — Music and Math', 'https://lessons.preshallfoundation.org/lesson/music-and-math/'],
  };

  // Bank standard key (banks.js ST) → ways, one per level (1, 2, 3). A way is
  // [music tag, how to solve it with music (Hebrew; never the numbers of an
  // item), source id, evidence label]. banks.js gives each plain item the way
  // of its level, so a topic is met through at least two musical models.
  // Dosage rules (#591, owner 23.10 15:54): the ways an item is solved with
  // share one strongly evidenced mechanism (M1, M2, M3, M6). A way ending in
  // EXTRA is optional extra practice; WEAK marks M4/M5/M7 (weak evidence),
  // which are never primary. banks.js gives the item a primary way.
  const EXTRA = Object.freeze({ optional: true });
  const WEAK = Object.freeze({ optional: true, evidence: 'weak' });
  const music = {
    COUNT_OBJ: [
      ['oneSoundOneThing', 'לכל נקישת תוף מזיזים חפץ אחד. בסוף שואלים: כמה יש? נגנו שוב מהר יותר — המספר לא משתנה.', 'mcdonel2015', 'A'],
      ['beatsAndRests', 'בשמונה פְעָמוֹת רק חלק נשמעות: ספרו את כל הפְעָמוֹת עם אסימונים, ואז רק את הצלילים — שני מספרים שונים.', 'mcdonel2015', 'A', EXTRA],
    ],
    NEXTPREV: [
      ['nextBeat', 'ספרו פְעָמוֹת בקול עם המטרונום ועצרו: איזה מספר תגידו בפַּעֲמָה הבאה? ואיזה אמרתם לפניה?', 'mcdonel2015', 'A'],
      ['accentNext', 'הדגישו כל פַּעֲמָה שנייה: אחרי מספר מודגש בא מספר שקט — הבא אחריו. ספרו קדימה ואחורה עם הנקישות.', 'das2023', 'A', EXTRA],
    ],
    COUNT_FWD: [
      ['countOnBeats', 'התחילו לספור מהמספר שניתן, פַּעֲמָה לכל מספר, בקצב קבוע. הקצב לא נותן לדלג על מספר.', 'mcdonel2015', 'A'],
      ['tenAsOctave', 'כל עשרה מספרים הם מחזור ג׳אפטאל אחד (2 + 3 + 2 + 3) שנסגר בגונג. ספרו קדימה ושמעו מתי נסגרת עשרת.', 'rusconi2005', 'A', WEAK],
    ],
    COUNT_BACK: [
      ['countDownBeats', 'ספרו אחורה פַּעֲמָה לכל מספר, כמו ספירה לאחור לפני שהשיר מתחיל. הקצב שומר שלא מדלגים.', 'mcdonel2015', 'A'],
      ['tenAsOctave', 'ספירה אחורה: כשיורדים מתחת לעשרת נפתח מחזור חדש של עשר, והגונג מסמן את המעבר. שמעו אותו ואמרו את המספר.', 'rusconi2005', 'A', WEAK],
      ['restCount', 'ספרו אחורה בלב ונקשו רק במספרים הזוגיים — ספירה אחורה עם שקטים בין הצלילים.', 'mcdonel2015', 'A', EXTRA],
    ],
    SKIP2: [
      ['accentSkip', 'שמרו פַּעֲמָה קבועה והדגישו כל פַּעֲמָה שנייה. אמרו בקול רק את המודגשות: 2, 4, 6…', 'das2023', 'A'],
      ['halfNoteSkip', 'כל חצי תו נמשך שתי פְעָמוֹת. סופרים את החצאים קדימה או אחורה: 2, 4, 6… משך התו הוא גודל הדילוג.', 'azaryahu2020', 'A', EXTRA],
      ['composeSkips', 'הרכיבו תיפוף שבו כל קבוצה היא 2 פְעָמוֹת, וספרו קבוצות: כמה פְעָמוֹת יש ב־5 קבוצות? ואחורה מ־50?', 'das2023', 'A', EXTRA],
    ],
    SKIP5: [
      ['accentSkip', 'הדגישו כל פַּעֲמָה חמישית ואמרו רק את המודגשות: 5, 10, 15… המספרים האלה מסתיימים ב־5 או ב־0.', 'das2023', 'A'],
      ['handClap', 'כף יד = 5 אצבעות: מחיאת כף לכל חמישייה. התחילו מכפולה של 5 והמשיכו — מחיאה, מספר.', 'das2023', 'A', EXTRA],
      ['skipReply', 'קריאה ותשובה בקבוצות של 5 פְעָמוֹת: כל תשובה היא עוד קבוצה שלמה. סך הפְעָמוֹת מתחילת הקריאה הוא האיבר הבא.', 'das2023', 'A', EXTRA],
    ],
    GROUP10: [
      ['tenBeatBars', 'מקבצים את הפְעָמוֹת בתיבות של עשר, הדגשה בראש כל תיבה. מספר ההדגשות הוא העשרות, והפְעָמוֹת אחרי ההדגשה האחרונה הן היחידות.', 'das2023', 'A'],
      ['wholeNotesTens', 'תו ארוך שנמשך עשר פְעָמוֹת הוא עשרת, ונקישה קצרה היא יחידה. נגנו מספר כתווים ארוכים וקצרים: כמה ארוכים וכמה קצרים?', 'azaryahu2020', 'A', EXTRA],
      ['fillTen', 'תיבה של עשר פְעָמוֹת היא עשרת. תיבות מלאות — ספרת העשרות; הפְעָמוֹת שחסרות בתיבה הפתוחה משלימות לעשר הבאה.', 'das2023', 'A', EXTRA],
    ],
    ADD10: [
      ['callResponse', 'המורה מתופף 3 פְעָמוֹת, הילד עונה 4. כולם מנגנים את הרצף המחובר — כמה פְעָמוֹת יחד? כתבו תרגיל.', 'mcdonel2015', 'A'],
      ['fillBar', 'תיבה של 10 פְעָמוֹת: נגנו את הפְעָמוֹת הראשונות, והשלימו עד 10 — החלק שהשלמתם הוא התשובה.', 'azaryahu2020', 'A', EXTRA],
    ],
    DECOMP10: [
      ['fillBar', 'תיבה של 10 פְעָמוֹת: תוף גבוה ואז תוף נמוך. כמה נמוכות צריך כדי להשלים ל־10? זה הפירוק.', 'azaryahu2020', 'A', EXTRA],
      ['twoDrums', 'עשרה חברים, שני כלים: חלקו — כמה בתוף וכמה בשייקר? נגנו כל פירוק ושמעו שתמיד יוצא 10.', 'mcdonel2015', 'A'],
    ],
    ADD20: [
      ['callResponse', 'קריאה ותשובה: משפט של פְעָמוֹת ומשפט תשובה. מחברים את שני המשפטים — אפשר להתחיל מהגדול ולהוסיף.', 'mcdonel2015', 'A'],
      ['tenThenMore', 'נגנו עד 10 בתוף, והמשיכו בשייקר: קודם משלימים לעשר, ואז מוסיפים את השאר.', 'das2023', 'A', EXTRA],
    ],
    EQ_LEFT: [
      ['sameLength', 'שני משפטי תיפוף נמשכים אותו זמן גם אם מחולקים אחרת: 3 ו־4 מול 5 ו־2. סימן השוויון אומר «אותו אורך».', 'azaryahu2020', 'A', EXTRA],
      // balanceBars restored from 855a184 (#595). The wording is the archived
      // one; the source is the M3 study a way on this mechanism may cite.
      ['balanceBars', 'סימן השוויון אומר: שני הצדדים נמשכים אותו זמן. נגנו את הצד השני והשלימו נקישות עד שהם שווים.', 'azaryahu2020', 'A'],
      ['callResponse', 'הפכו את שני המשפטים — קודם התשובה ואז הקריאה. האורך הכולל לא משתנה: זה חוק החילוף.', 'mcdonel2015', 'A', EXTRA],
    ],
    MULTIADD: [
      ['callResponse', 'שלושה כלים זה אחרי זה: תוף, שייקר, פעמון. ספרו את כל הפְעָמוֹת — ונסו לחבר קודם זוג שנותן 10.', 'mcdonel2015', 'A', EXTRA],
      ['fillBar', 'תיבה אחת, כמה תווים: חברו את האורכים בכל סדר — התיבה נשארת שלמה. חפשו את הזוג שמשלים לעשר.', 'azaryahu2020', 'A', EXTRA],
      ['tenThenMore', 'שלושה מחוברים: נגנו קודם את השניים שמשלימים לעשר — תוף עד עשר — ואז את השלישי בשייקר והמשיכו לספור.', 'das2023', 'A'],
    ],
    TENS: [
      ['accentTens', 'ספרו פְעָמוֹת והדגישו כל עשירית. חיבור עשרות הוא עוד הדגשות: 3 הדגשות ועוד 2 — כמה הדגשות, וכמה פְעָמוֹת בסך הכול?', 'das2023', 'A'],
      ['tenAsOctave', 'קפיצה של עשר בישר המספרים היא מחזור שלם של עשר מכות שנסגר בגונג. סופרים מחזורים קדימה או אחורה.', 'rusconi2005', 'A', WEAK],
    ],
    SUB10: [
      ['takeAwayBeats', 'עיגול לכל פַּעֲמָה: הפְעָמוֹת שמחסרים נעלמות אחת־אחת (שקט במקומן). כמה עיגולים נשארו נשמעים?', 'mcdonel2015', 'A'],
      ['fillBar', 'חיסור כהשלמה: כמה פְעָמוֹת חסרות מהמשפט הקצר כדי להגיע למשפט הארוך? נגנו את ההשלמה.', 'azaryahu2020', 'A', EXTRA],
    ],
    SUB20: [
      ['takeAwayBeats', 'משפט של פְעָמוֹת ארוך יותר מעשר: הסירו קודם את מה שמעל עשר, ואז את השאר — הקשיבו לכמה שנשאר.', 'mcdonel2015', 'A'],
      ['fillBar', 'השלמה במקום חיסור: מהמספר הקטן נגנו פְעָמוֹת עד הגדול וספרו כמה הוספתם.', 'azaryahu2020', 'A', EXTRA],
      ['doublePhrase', 'נגנו משפט וחזרו עליו: שני משפטים שווים הם כפולה. חיסור ליד כפולה: מורידים משפט אחד, ועוד או פחות פַּעֲמָה.', 'das2023', 'A', EXTRA],
    ],
    NLINE: [
      ['scaleSteps', 'ישר המספרים הוא סולם: כל מספר צליל, כל צעד ימינה — צליל גבוה יותר. מצאו את המקום לפי הצליל.', 'rusconi2005', 'A', WEAK],
      ['lineStepBeats', 'על ישר המספרים כל קו הוא פַּעֲמָה: מתחילים ב־0 ומקישים פַּעֲמָה לכל קו עד הסימון. מספר הפְעָמוֹת הוא המספר. בקפיצות: פַּעֲמָה לקפיצה.', 'mcdonel2015', 'A'],
      ['tenAsOctave', 'עשרת שלמה היא מחזור של עשר מכות (2 + 3 + 2 + 3) שנסגר בגונג. כך מוצאים מהר בין אילו עשרות מספר נמצא.', 'rusconi2005', 'A', WEAK],
    ],
    NUMBER_LINE_APPROX: [
      ['countFromLandmark', 'מתחילים בעשרת הקרובה לסימון וממשיכים לספור פַּעֲמָה לכל קו עד הסימון: פחות ספירה, אותו מספר.', 'mcdonel2015', 'A'],
      ['tenAsOctave', 'ספרו מחזורים מ־0: כל מחזור של עשר הוא עשרת. המספר נמצא בין שני גונגים — איזה קרוב יותר?', 'rusconi2005', 'A', WEAK],
    ],
    WORD_COLLECT: [
      ['callResponse', 'כל קבוצה בסיפור היא משפט פְעָמוֹת. נגנו את שתי הקבוצות ברצף וספרו הכול יחד.', 'mcdonel2015', 'A'],
      ['twoDrums', 'קבוצה אחת בתוף, השנייה בשייקר. מנגנים זו אחרי זו — כמה צלילים בסך הכול?', 'mcdonel2015', 'A', EXTRA],
      ['fillBar', 'כתבו את הסיפור כתיבה: החלק הראשון, החלק השני, והשלם. ואז את התרגיל שמתאים.', 'azaryahu2020', 'A', EXTRA],
    ],
    WORD_REMOVE: [
      ['takeAwayBeats', 'הקבוצה כולה — משפט פְעָמוֹת. מה שהלך — פְעָמוֹת שהופכות לשקט. כמה צלילים נשארו?', 'mcdonel2015', 'A'],
      ['twoDrums', 'הכול בתוף; מה שיוצא מהקבוצה עובר לשייקר. ספרו רק את התופים שנשארו.', 'mcdonel2015', 'A', EXTRA],
      ['fillBar', 'כתבו את הסיפור כתיבה: השלם, מה שהוסר, ומה שנשאר — ואז את תרגיל החיסור.', 'azaryahu2020', 'A', EXTRA],
    ],
    WORD_COMPARE: [
      ['twoDrums', 'קבוצה אחת בתוף וקבוצה שנייה בשייקר, פַּעֲמָה מול פַּעֲמָה. כשכלי אחד משתתק — כמה פְעָמוֹת המשיך השני לבד?', 'mcdonel2015', 'A'],
      ['sameLength', 'שני משפטים באורכים שונים: השלימו את הקצר עד שיהיה כמו הארוך — ההשלמה היא ההפרש.', 'azaryahu2020', 'A', EXTRA],
      ['fillBar', 'כתבו את ההשוואה כשתי תיבות זו מעל זו: הארוכה, הקצרה, והחלק שבולט — זה ההפרש ותרגיל החיסור.', 'azaryahu2020', 'A', EXTRA],
    ],
    GEO_SORT: [
      ['floorWalkSides', 'הולכים על קווי הצורה שעל הרצפה, צעד בכל פַּעֲמָה. בכל צלע מתחילים משפט חדש: מספר המשפטים עד ההתחלה הוא מספר הצלעות.', 'moore2012', 'A', WEAK],
      ['shapeLoop', 'כל צלע היא תו, והצורה היא לולאה שחוזרת: משולש — לולאה של 3 תווים, מרובע — של 4. שמעו את הלולאה פעמיים וזהו את הצורה.', 'azaryahuPatterns', 'A'],
      ['turnCount', 'בכל פינה מסתובבים עם הגוף על פַּעֲמָה מודגשת. ספרו את הסיבובים עד שחוזרים לכיוון ההתחלה — זה מספר הקודקודים.', 'smith2014', 'A', WEAK],
    ],
    RIGHT_ANGLE: [
      ['musicalTurns', 'צעדו לפי התיפוף: ישר, פנייה של רבע סיבוב, ישר. פנייה כזו היא זווית ישרה — כמו פינת דף.', 'shoval2011', 'A', WEAK],
      ['armQuarterTurn', 'יד אחת קדימה, השנייה מסתובבת בארבע פְעָמוֹת עד לצד הגוף: רבע סיבוב, זווית ישרה. עוצרים קודם — חדה; ממשיכים — קהה.', 'smith2014', 'A', WEAK],
      ['quarterTurnBar', 'סיבוב שלם הוא תיבה של ארבעה רבעים. זווית ישרה היא רבע סיבוב, תו רבע אחד; פחות מרבע — חדה, יותר — קהה.', 'azaryahu2020', 'A'],
    ],
    POLY_CUT_A: [
      ['joinWalk', 'כל ילד הולך בקצב סביב צורה משלו. מצמידים את הצורות והולכים יחד סביב הצורה החדשה: הצלע המשותפת כבר לא בדרך.', 'moore2012', 'A', WEAK],
      ['shapeAsBar', 'הצורה השלמה היא תיבה, וכל חלק שגזרתם הוא תו בתוכה: שני חצאים, או רבע ושלושה רבעים. בהרכבה החלקים ממלאים את התיבה בדיוק.', 'azaryahu2020', 'A'],
      ['mirrorPattern', 'גזרו לאורך קו וצרו שני חלקים: נגנו את המקצב של כל חלק. חלקים זהים נשמעים אותו דבר.', 'azaryahuPatterns', 'A', EXTRA],
    ],
    LENGTH: [
      ['heelToeSteps', 'הולכים לאורך החפץ עקב־אגודל, צעד בכל פַּעֲמָה: מספר הפְעָמוֹת הוא האורך בצעדים. רגל גדולה סופרת פחות, ולכן צריך יחידה קבועה.', 'moore2012', 'A', WEAK],
      ['clipClaps', 'מניחים אטבים זה אחרי זה לאורך החפץ ומוחאים כף על כל אטב, וכל אטב חמישי בהדגשה. האורך: כמה חמישיות ועוד כמה אטבים.', 'das2023', 'A', EXTRA],
      ['cmNote', 'לכל חפץ תו משלו: ס״מ אחד הוא פַּעֲמָה אחת. חפץ באורך 8 ס״מ הוא תו של 8 פְעָמוֹת. נגנו את התו ובדקו בסרגל שהמספר זהה.', 'azaryahu2020', 'A'],
    ],
    CLOCK: [
      ['clockWalk', 'עומדים במרכז מעגל של 12 מספרים על הרצפה ומסתובבים פַּעֲמָה לכל מספר, מ־12 עד השעה. מספר הפְעָמוֹת הוא השעה.', 'moore2012', 'A', WEAK],
      ['hourAccents', 'נקשו 12 פְעָמוֹת בתיבה אחת והדגישו רק את הפַּעֲמָה שהמחוג הקטן מצביע עליה. מספר הפַּעֲמָה המודגשת הוא השעה.', 'das2023', 'A'],
      ['hourChimes', 'פעמון השעה מצלצל צלצול אחד לכל שעה. סופרים את הצלצולים: מספר הצלילים הוא המספר שהמחוג הקטן מראה.', 'mcdonel2015', 'A', EXTRA],
    ],
    MONEY: [
      ['coinGroups', 'מטבע של 5 הוא חמש מחיאות מקובצות, מטבע של 10 — עשר, עם הדגשה בראש כל קבוצה. סופרים בקבוצות: 10, 20, 25… ולא מטבע מטבע.', 'das2023', 'A'],
      ['takeAwayBeats', 'עודף הוא חיסור: נגנו את מה ששילמתם, השתיקו את המחיר — הפְעָמוֹת שנשארו נשמעות הן העודף.', 'mcdonel2015', 'A', EXTRA],
      ['fillBar', 'עודף כהשלמה: מהמחיר נגנו פְעָמוֹת עד הסכום ששילמתם וספרו כמה הוספתם.', 'azaryahu2020', 'A', EXTRA],
    ],
    PICTOGRAM: [
      ['keyGroups', 'כשסמל שווה 1: פַּעֲמָה לכל סמל. כשסמל שווה 2, כל סמל הוא קבוצה של שתי פְעָמוֹת: טה־טה. נגנו שורה וספרו בקפיצות של 2 — כך קוראים את המפתח.', 'das2023', 'A'],
      ['rowDurations', 'כל שורה היא תו שאורכו כמספר הסמלים. נגנו שתי שורות יחד: מי שנגמרת קודם קטנה יותר, והפְעָמוֹת שהשנייה ממשיכה לבד הן ההפרש.', 'azaryahu2020', 'A', EXTRA],
      ['stairRows', 'סדרו את השורות מהקצרה לארוכה ונגנו ברצף: הדגם צריך לגדול בכל שורה. שורה ששוברת את הדגם — שם טעיתם בספירה.', 'azaryahuPatterns', 'A', EXTRA],
    ],
    BARCHART: [
      ['barNotes', 'כל עמודה היא תו: גובה העמודה הוא מספר הפְעָמוֹת שהתו נמשך. נגנו את העמודות לפי הסדר — התו הארוך ביותר הוא העמודה הגבוהה.', 'azaryahu2020', 'A'],
      ['gridBeats', 'קווי הרשת בדיאגרמה הם פְעָמוֹת, וכל קו חמישי מודגש. קוראים עמודה בקפיצות — 5, 10 — ועוד כמה פְעָמוֹת עד הראש שלה.', 'das2023', 'A', EXTRA],
      ['barStepWalk', 'צועדים לאורך כל עמודה, צעד לכל משבצת, ומוחאים כף בראשה. מי שהלך יותר צעדים — העמודה הגבוהה; ההפרש בצעדים הוא ההפרש.', 'moore2012', 'A', WEAK],
    ],
    CHART100: [
      ['rowAccent', 'כל שורה בלוח המאה היא תיבה של עשר פְעָמוֹת. איזו תיבה זו — העשרות; איזו פַּעֲמָה מודגשת בתוכה — היחידות.', 'das2023', 'A'],
      ['columnPattern', 'בכל עמודה בלוח המאה ספרת היחידות חוזרת: 3, 13, 23… נגנו את העמודה כדגם שחוזר כל עשר פְעָמוֹת ומצאו מה משתנה ומה נשאר.', 'azaryahuPatterns', 'A', EXTRA],
      ['tenAsOctave', 'ירידה שורה בלוח המאה היא עוד מחזור של עשר, וגונג. צעד ימינה או שמאלה הוא מכה אחת. נגנו את המסלול.', 'rusconi2005', 'A', WEAK],
    ],
    // #751: fixed accents (das2023) are the one main way, as in CHART100 that
    // builds on patterns; the MusiMath ways stay as EXTRA and keep their D.
    PATTERN: [
      ['fixedAccents', 'שמרו פַּעֲמָה קבועה, וההדגשה חוזרת תמיד באותו מקום בדגם. אחרי ההדגשה הדגם מתחיל מחדש — כך יודעים מה בא עכשיו.', 'das2023', 'A'],
      ['melodyAb', 'דגם AB בצליל: גבוה, נמוך, גבוה, נמוך… שירו אותו והמשיכו — הצליל הבא הוא מה שהדגם מכתיב.', 'azaryahuPatterns', 'D', EXTRA],
      ['mirrorPattern', 'סדרו 8 פְעָמוֹת בשורה וצרו דגם סימטרי; הפכו אותו ובדקו אם המוזיקה משתנה.', 'azaryahuPatterns', 'D', EXTRA],
      ['composePattern', 'הרכיבו דגם AAB או ABC בצלילים ובצורות: אותו דגם, פעם בצליל ופעם בצורה — מה חוזר ואיפה?', 'azaryahuPatterns', 'D', EXTRA],
    ],
  };

  return { grade: 'א', ST: {}, items: [], music: music, sources: sources };
});
