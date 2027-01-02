// MelodyMath — honest coverage of the official א׳–ד׳ programme.
//
// Every row is a topic the Ministry document names. Status is covered,
// partial, or gap. Gaps stay visible. This is not a marketing matrix.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const COVERED = 'covered';
  const PARTIAL = 'partial';
  const GAP = 'gap';

  const STATUS_HE = {
    covered: 'מכוסה',
    partial: 'חלקי',
    gap: 'לא מכוסה',
  };

  const STRAND_HE = {
    numbers: 'מספרים ופעולות',
    fractions: 'שברים',
    geometry: 'גאומטריה',
    measure: 'מדידות',
    data: 'חקר נתונים',
    decimals: 'שברים עשרוניים',
  };

  // Official topics from Newprogramgrade1–4.pdf (read 13.8.2026).
  const MATRIX = [
    { grade: 'א', strand: 'numbers', topic: 'ספירה עד 100 קדימה ואחורה ממספר כלשהו', status: COVERED, note: 'כולל אחורה ודילוגי 2 מ־50 ודילוגי 5; «ספור את הפְעָמוֹת» — המטרונום מדגיש כל פַּעֲמָה n בדילוגי 2/5/10 (grade1Music)' },
    { grade: 'א', strand: 'numbers', topic: 'מנייה עד 100, קיבוץ ל־10', status: COVERED, note: 'קיבוץ לעשרות; אין אומדן פתוח' },
    { grade: 'א', strand: 'numbers', topic: 'ישר המספרים — מיקום מדויק ומקורב עד 100', status: COVERED, note: 'ישר אינטראקטיבי 0–20 ו־0–100; כל צעד הוא מכה וכל 10 הם מחזור ג׳אפטאל שנסגר בגונג (numberLine)' },
    { grade: 'א', strand: 'numbers', topic: 'חיבור וחיסור בתחום 10 ואז 20; פירוקי 10; = משמאל; יותר משני מחוברים', status: COVERED, note: 'תרגול סגור, לא אסטרטגיה נלמדת' },
    { topicId: 'mm-cur-5', grade: 'א', strand: 'numbers', topic: 'קריאה וכתיבה של מספרים, לוח מאה, שם־מספר', status: COVERED, note: 'לוח מאה עם צלילי עשרות ויחידות (grade1Music)' },
    { topicId: 'mm-cur-4', grade: 'א', strand: 'numbers', topic: 'חיבור וחיסור בעשרות שלמות עד 100', status: COVERED, note: '20+60 ודומיהם' },
    { grade: 'א', strand: 'numbers', topic: 'סדרות דגמים צורניים + יצירת סדרה', status: COVERED, note: 'סדרות צליליות וצורניות AB, AAB, ABC (grade1Music)' },
    { grade: 'א', strand: 'numbers', topic: 'מצבי חיבור/חיסור מחיי יום־יום (איסוף, הוספה, הפרדה, גריעה)', status: COVERED, note: 'איסוף, הוספה, הפרדה, גריעה והשוואה — בניסוחים יומיומיים ומוזיקליים' },
    { grade: 'א', strand: 'geometry', topic: 'מיון מצולעים, קודקוד וצלע, פירוק והרכבה', status: COVERED, note: 'מיון לפי צלעות וקודקודים וזווית ישרה; גזירת ריבוע ומלבן, הרכבת מלבן משני ריבועים, משולשים במגן דוד ומה נשמר — בכתב, בלי גזירה בפועל' },
    { grade: 'א', strand: 'measure', topic: 'מדידת אורך (מתווך, ס״מ, סרגל)', status: COVERED, note: 'קוביות אורך ואז ס״מ בסרגל מצויר' },
    { grade: 'א', strand: 'measure', topic: 'שעון אנלוגי בשעות שלמות', status: COVERED, note: 'שעון מצויר בשעות שלמות' },
    { grade: 'א', strand: 'measure', topic: 'כסף — מטבעות וסכומים', status: COVERED, note: 'מטבעות של 1, 2, 5 ו־10 ₪, סכום ועודף עד 10 ₪; אין אגורות' },
    { grade: 'א', strand: 'data', topic: 'דיאגרמת עמודות ופיקטוגרם', status: COVERED, note: 'קריאת פיקטוגרם במפתח 1 ודיאגרמת עמודות, כולל הפרש וסכום' },

    { grade: 'ב', strand: 'numbers', topic: 'מספרים עד 1,000, מבנה עשרוני, זוגי/אי־זוגי', status: COVERED, note: 'מאות/עשרות/יחידות, זוגי/אי־זוגי והשוואה; גם בלי מוזיקה. «זוגי או אי־זוגי בשמיעה» — האם המקצב נגמר בזוג שלם (grade2Music)' },
    { grade: 'ב', strand: 'numbers', topic: 'חיבור וחיסור דו־ספרתי במאוזן ובמאונך עד 100', status: COVERED, note: 'במאוזן ובמאונך, עם וללא מעבר עשרות; במאונך היחידות בתוף והעשרות בבס, ופריטה = 10 מכות תוף מול צליל בס אחד (grade2Music)' },
    { grade: 'ב', strand: 'numbers', topic: 'שליטה בכפולות 2, 4, 5, 10', status: COVERED, note: '3, 6, 7, 8, 9 חסומים עד שליטה בליבה; «תיבות × פְעָמוֹת» עם הדגשה על פַּעֲמָה ראשונה בכל תיבה (grade2Music)' },
    { grade: 'ב', strand: 'numbers', topic: 'חילוק לחלקים ולהכלה על אותם מספרים', status: COVERED, note: 'בלי המונחים הפורמליים לתלמיד' },
    { grade: 'ב', strand: 'geometry', topic: 'פירוק והרכבה של מצולעים; זווית ישרה', status: COVERED, note: 'זווית ישרה ומיון מצולעים; פירוק מלבן, ריבוע וטרפז והרכבה מחדש, ומה נשמר (מספר קודקודים) — בכתב, בלי גזירה' },
    { grade: 'ב', strand: 'measure', topic: 'ס״מ, היקף, חצאי שעות', status: COVERED, note: 'ס״מ בסרגל, היקף מצולע, וחצאי שעות — «חצי שעה = חצי תיבה» עם חצי תיבה חזק וחצי חלש (grade2Music)' },
    { grade: 'ב', strand: 'measure', topic: 'כסף — סכום בשטרות ובמטבעות, קנייה ועודף', status: COVERED, note: 'סכום בשטרות ובמטבעות, יותר מטבעות אינו בהכרח יותר כסף, קנייה ועודף בשקלים ורווח ממכירה. אגורות אינן ב־PDF של ב׳ (הן בג׳): פריטי האגורות של ב׳ מתרגלים את השורה הזו כהקדמה לג׳' },
    { grade: 'ב', strand: 'measure', topic: 'נפח תיבות — מנייה של קוביות', status: COVERED, note: 'מנייה של קוביות בשכבות, שכבה חסרה, הוספת שכבה והשוואת תיבות. בלי ציור של התיבה, אין מדידה בכלים אמיתיים, ואין קישור מוזיקלי — כך בתוכנית (§5)' },
    { grade: 'ב', strand: 'data', topic: 'טבלה, עמודות, פיקטוגרם', status: COVERED, note: 'קריאת טבלת נתונים, פיקטוגרם ודיאגרמת עמודות' },

    { grade: 'ג', strand: 'numbers', topic: 'מספרים עד 10,000, מבנה עשרוני', status: COVERED, note: 'פריסה עשרונית מלאה, ערך המקום והשוואת תדרים ארבע־ספרתיים עד 10,000' },
    { grade: 'ג', strand: 'numbers', topic: 'חיבור/חיסור במאוזן ובמאונך עד רבבה', status: COVERED, note: 'במאוזן ובמאונך עד 10,000, עם וללא המרה/פריטה, כולל פריטה מ־10,000 ושאלות מילוליות' },
    { grade: 'ג', strand: 'numbers', topic: 'לוח כפל 10×10 (אחרי 2/4/5/10)', status: COVERED, note: 'כל עובדות 1–10 × 1–10 בבנק (ב׳ + ג׳), חוק החילוף והפילוג וגורם חסר; 3, 6, 7, 8, 9 נפתחים אחרי השער; לוח 3 נשמע ב־3/4 ולוח 6 ב־6/8. כפל במאונך — כיתה ד׳' },
    { grade: 'ג', strand: 'numbers', topic: 'חילוק עם שארית; כפל/חילוק ב־10, 100, 1,000', status: COVERED, note: 'שארית כפְעָמוֹת שנשארו מחוץ לתיבה («3 שארית 2») וכפל/חילוק ב־10, 100, 1,000' },
    { grade: 'ג', strand: 'numbers', topic: 'שאלות השוואה כפליות ודו־שלביות', status: COVERED, note: '«פי כמה» בין שני טמפו ותדרים במרחק אוקטבה; שאלות מילוליות דו־שלביות (כפל ואז חיבור/חיסור); «בכמה» מול «פי כמה» על אותם מספרים' },
    { grade: 'ג', strand: 'geometry', topic: 'זווית שטוחה/קהה/ישרה/חדה; מיון משולשים', status: COVERED, note: 'סוגי זוויות במעלות ובשעון; משולשים לפי זוויות ולפי צלעות; בלי מדידה במד־זווית' },
    { grade: 'ג', strand: 'measure', topic: 'שטח מלבן; שעות ודקות', status: COVERED, note: 'שטח במשבצות ובסמ״ר; דקות ומשך זמן — בכתב, בלי שעון דקות מצויר' },
    { grade: 'ג', strand: 'measure', topic: 'כסף — המרה בין שקלים לאגורות ולעשרות אגורות', status: COVERED, note: 'שקלים לאגורות, אגורות במאות שלמות לשקלים, מטבעות של 10 אגורות, קנייה ועודף. ק״ג/ליטר אינם ב־PDF של ג׳: הפריטים שלהם עברו לד׳ (המרת יחידות)' },
    { grade: 'ג', strand: 'data', topic: 'איסוף, ארגון, דיאגרמות', status: COVERED, note: 'איסוף לטבלה, ארגון רשימה גולמית וסימני ספירה בטבלה, פיקטוגרם במפתח 2 ודיאגרמת עמודות של כלי נגינה' },

    { grade: 'ד', strand: 'numbers', topic: 'מספרים עד מיליון; אלגוריתמים במאונך; סדר פעולות', status: COVERED, note: 'ערך מקום, השוואה ועיגול עד מיליון; חיבור וחיסור במאונך עד 6 ספרות; כפל וחילוק במספר חד־ספרתי, גם במאונך; סימני התחלקות ב־3 וב־9; סדר פעולות עם סוגריים. נפתח מקישור הנושא; האבחון של ד׳ עדיין בודק רק שברים, גאומטריה ומדידה' },
    { grade: 'ד', strand: 'fractions', topic: 'שבר כחלק משלם — 1/2, 1/4, 1/8 מול תיבה 4/4', status: COVERED, note: 'הטענה הצרה היחידה; כולל השוואת משכים ושברים שווי ערך' },
    { grade: 'ד', strand: 'fractions', topic: 'שבר כחלק מכמות; שמות שונים לשבר; השוואה; חיבור/חיסור שברים', status: COVERED, note: 'חלק מכמות (גם 2/5 ו־3/4), שבר שווה ערך, השוואה בין שברים, חיבור וחיסור במכנים שווים וכשמכנה אחד כפולה של השני, מספרים מעורבים ושברים גדולים מ־1 (מעבר בין הצורות והשוואה). בלי אביזר המחשה — תרגיל כתוב' },
    { grade: 'ד', strand: 'geometry', topic: 'מקבילים, מאונכים, מרובעים, שטח פנים', status: COVERED, note: 'מקבילים, מאונכים, מיון מרובעים ואלכסונים, פאות ומקצועות של תיבה, שטח פנים של קובייה ושל תיבה' },
    { grade: 'ד', strand: 'measure', topic: 'יחידות אורך; זמן בלוח עברי/לועזי', status: COVERED, note: 'מ״מ, ס״מ, דצ״מ, מטר, ק״מ; גרם וק״ג; מ״ל וליטר; לוח לועזי; לוח עברי — חודשים, שנה מעוברת וספירת ימים בשיטת הא־ב' },
    { grade: 'ד', strand: 'measure', topic: 'כסף — חישובי קנייה ועודף', status: COVERED, note: 'המרת ₪/אגורות, מחיר כפול כמות ועודף מ־100 ו־200 ₪' },
    { grade: 'ד', strand: 'data', topic: 'טבלאות ודיאגרמות כולל שברים', status: COVERED, note: 'קריאת טבלה (גם במספרים גדולים), דיאגרמת עמודות ודיאגרמת עוגה, ושאלות «איזה חלק» בשבר. קריאה בלבד — אין בנייה של דיאגרמה ואין דיאגרמת עמודות כפולה' },

    // ה׳: one row per heading of the topics column of Newprogramgrade5.pdf
    // (read 21.10.2026, #559), in the order of the document. A row is covered
    // only when plain bank items carry its tag (test/grade5Coverage.test.js).
    { grade: 'ה', strand: 'numbers', topic: 'מספרים גדולים ממיליון ו־0: מבנה עשרוני, קריאה, כתיבה והשוואה', status: COVERED, note: 'ערך הספרה עד עשרות מיליונים, כתיבה בספרות, עוקב, השוואה והפרש בין מספרים גדולים. נפתח מקישור הנושא; האבחון של ה׳ עדיין בודק רק שברים, עשרוניים ונתונים' },
    { grade: 'ה', strand: 'numbers', topic: 'ארבע פעולות החשבון עד מיליון; עיגול ואומדן', status: COVERED, note: 'חיבור וחיסור במאונך, כפל וחילוק (גם בדו־ספרתי), תכונות ה־0 וה־1, סוגריים, עיגול מספרים ואומדן «בלי לחשב במדויק». אין חילוק ארוך מודרך צעד־צעד' },
    { grade: 'ה', strand: 'numbers', topic: 'ראשוניים ופריקים; פירוק לגורמים; סימני התחלקות', status: COVERED, note: 'ראשוני או פריק (גם 1 ו־2), פירוק לגורמים ראשוניים, גורם ראשוני גדול ביותר, סימני התחלקות ב־3 וב־5 ומלבנים בשטח ראשוני; מחלקים וכפולה משותפת גם דרך משקלים ותופים' },
    { topicId: 'mm-cur-42', grade: 'ה', strand: 'fractions', topic: 'ייצוג שברים במודלים ועל ישר המספרים; השבר כמנה; חלק משלם', status: COVERED, note: 'חלק צבוע ממלבן, שנתה על ישר המספרים, שבר גדול מ־1 בין שני שלמים, השבר כמנה (3 פיצות ל־4 ילדים, 25 מ׳ ל־4) ומציאת השלם מחלק נתון. תיאור במילים — בלי ציור' },
    { topicId: 'mm-cur-41', grade: 'ה', strand: 'fractions', topic: 'הרחבה, צמצום והשוואה של שברים', status: COVERED, note: 'הרחבה, צמצום עד הסוף, השוואה במכנים שונים — גם בלי מוזיקה' },
    { grade: 'ה', strand: 'fractions', topic: 'שבר מכמות', status: COVERED, note: 'מציאת הכמות החלקית, מציאת השלם ומציאת החלק — כולם בלי מוזיקה' },
    { grade: 'ה', strand: 'fractions', topic: 'חיבור וחיסור שברים במכנים שונים', status: COVERED, note: 'מכנה שהוא כפולה של השני, מכנים עם גורם משותף (1/6 + 1/4) ומכנים זרים; תיבה מעורבת (1/4 + 1/8 + 1/16); מספרים מעורבים — מעבר לשבר לא אמיתי וחזרה, השוואה וחיבור/חיסור בניסוח מילולי; אומדן סכום' },
    { grade: 'ה', strand: 'decimals', topic: 'שברים עשרוניים: ערך מקום, השוואה, מעבר משבר פשוט', status: COVERED, note: 'עשיריות, מאיות ואלפיות; הגדלה והקטנה פי 10, 100 ו־1,000; מעבר לשבר פשוט ולהפך; מטרים וס״מ; סדר והשוואה; שניות לפַּעֲמָה (60/BPM) כהקשר מוזיקלי' },
    { grade: 'ה', strand: 'decimals', topic: 'חיבור וחיסור שברים עשרוניים', status: COVERED, note: 'כולל עודף בשקלים, תרגיל עם שבר פשוט ועשרוני, עיגול לעשיריות ולשלם ואומדן; אין חיבור במאונך' },
    { grade: 'ה', strand: 'geometry', topic: 'משולשים, גובה, שטח משולש ומקבילית', status: COVERED, note: 'היקף מצולע כסכום הצלעות, לפני היקף המעגל בו׳; גובה במשולש (גם מחוץ למשולש קהה־זווית) ושני גבהים במקבילית; שטח משולש ושטח מקבילית, מציאת גובה או בסיס מהשטח והקשר למלבן. חישוב ושאלות כתובות — אין סרטוט גבהים' },
    { grade: 'ה', strand: 'geometry', topic: 'גופים: פירמידות ישרות ומנסרות ישרות — תכונות ופריסות', status: COVERED, note: 'פאות, מקצועות וקודקודים של מנסרות ופירמידות, וכמה מלבנים או משולשים יש בפריסה. בלי גזירה וקיפול' },
    { grade: 'ה', strand: 'data', topic: 'קריאה ופרשנות של דיאגרמות; שכיחות ושכיח', status: COVERED, note: 'שכיחות וטבלת שכיחויות, שכיח, דיאגרמת עמודות, דיאגרמת עוגה ופיקטוגרם שבו סמל שווה 9. קריאה בלבד — אין בנייה של דיאגרמה' },

  ];

  // Official Ministry of Education pages only. Both URLs answered 200 on
  // 21.10.2026; the page links the six PDFs.
  const OFFICIAL_PAGE = 'https://pop.education.gov.il/tchumey_daat/matmatika/yesodi/oraat-math/new-curriculum/';
  const OFFICIAL_PDF = 'https://meyda.education.gov.il/files/Mazkirut_Pedagogit/math/primary-school/math2023/Newprogramgrade';
  const SOURCE_READ = '21.10.2026';
  const UNVERIFIED_HE = 'לא אומת';

  // Verbatim text from Newprogramgrade<n>.pdf for the row's grade (checked
  // 21.10.2026 with pdftotext, whitespace ignored). A row without a quote
  // shows 'לא אומת': for ב׳ the PDF has no אגורות (they are in ג׳, so the
  // ב׳ money row is the bills-and-coins item the PDF does name). The ג׳
  // PDF has no ק״ג/ליטר, so its row is the money conversion it does name;
  // the ק״ג/ליטר items moved to ד׳, whose PDF teaches them (#591).
  const OFFICIAL_QUOTE = {
    'ספירה עד 100 קדימה ואחורה ממספר כלשהו': 'ספירה עד 100 קדימה וספירה אחורה ממספר כלשהו',
    'מנייה עד 100, קיבוץ ל־10': 'ומנייה באמצעות קיבוץ לקבוצות של 10 פריטים',
    'ישר המספרים — מיקום מדויק ומקורב עד 100': 'סידור מספרים על ישר המספרים',
    'חיבור וחיסור בתחום 10 ואז 20; פירוקי 10; = משמאל; יותר משני מחוברים': 'השליטה בפירוקים השונים של המספר 10 לשני מחוברים',
    'חיבור וחיסור בעשרות שלמות עד 100': 'חיבור וחיסור בעשרות שלמות',
    'קריאה וכתיבה של מספרים, לוח מאה, שם־מספר': 'קריאה וכתיבה ושל המספרים הטבעיים עד 100',
    'סדרות דגמים צורניים + יצירת סדרה': 'בסדרות של דגמים חוזרים',
    'מצבי חיבור/חיסור מחיי יום־יום (איסוף, הוספה, הפרדה, גריעה)': "המשמעויות של פעולת החיבור בכיתה א' הן: א. איסוף, ב. הוספה",
    'מיון מצולעים, קודקוד וצלע, פירוק והרכבה': 'פירוק והרכבה של מצולעים',
    'מדידת אורך (מתווך, ס״מ, סרגל)': 'מדידה באמצעות סרגל',
    'שעון אנלוגי בשעות שלמות': 'קריאת שעון מחוגים בשעות שלמות',
    'כסף — מטבעות וסכומים': 'היכרות עם מטבעות ועם שטרות',
    'דיאגרמת עמודות ופיקטוגרם': 'קריאת נתונים המוצגים בפיקטוגרם',
    'מספרים עד 1,000, מבנה עשרוני, זוגי/אי־זוגי': 'קריאה וכתיבה של המספרים עד 1,000 במילים ובספרות',
    'כסף — סכום בשטרות ובמטבעות, קנייה ועודף': 'הצגת סכום נתון בשטרות ובמטבעות שונים',
    'חיבור וחיסור דו־ספרתי במאוזן ובמאונך עד 100': 'חיבור וחיסור במאונך של מספרים דו-ספרתיים',
    'שליטה בכפולות 2, 4, 5, 10': "הכפולות הנלמדות בכיתה ב'",
    'חילוק לחלקים ולהכלה על אותם מספרים': 'חילוק לחלקים וחילוק להכלה',
    // Grade-ב׳ patterns in the תשפ״ז programme (the Ministry concentration
    // for the new programme, grade-ב׳ table, algebra-readiness strand).
    'דגמים ולופים: זיהוי והרחבת קבוצות שוות, כפל כחזרה מחזורית וחקר תבניות קצב': 'זיהוי חוקיות בסדרות מספריות',
    // Grade-ג׳ patterns: the grade-3 loops set (#1195) — a loop with a
    // stop condition and cumulative counting.
    'דגמים ולופים: לופים עם תנאי, ספירה מצטברת וחקר תבניות קצב': 'זיהוי חוקיות בסדרות מספריות',
    // Grade-ד׳ patterns: the grade-4 loops set (#1195).
    'דגמים ולופים: לופים במספרים גדולים וחקר תבניות קצב': 'זיהוי חוקיות בסדרות מספריות',
    'פירוק והרכבה של מצולעים; זווית ישרה': 'מצולעים נתונים לכאלה שיש בהם זווית ישרה',
    'ס״מ, היקף, חצאי שעות': 'קריאת שעון מחוגים בשעות שלמות ובחצאי שעות',
    'נפח תיבות — מנייה של קוביות': 'חישוב מספר הקוביות המרכיבות תיבה',
    'טבלה, עמודות, פיקטוגרם': 'קריאת נתונים מטבלה, איסוף נתונים והצגתם בטבלה',
    'מספרים עד 10,000, מבנה עשרוני': 'הכרת המספרים הטבעיים בתחום הרבבה',
    'כסף — המרה בין שקלים לאגורות ולעשרות אגורות': 'המרה של שקלים לאגורות ולעשרות אגורות',
    'חיבור/חיסור במאוזן ובמאונך עד רבבה': 'חיבור וחיסור במאוזן ובמאונך',
    'לוח כפל 10×10 (אחרי 2/4/5/10)': 'השלמה וביסוס הכפולות בלוח הכפל',
    'חילוק עם שארית; כפל/חילוק ב־10, 100, 1,000': 'תרגילי חילוק עם שארית',
    'שאלות השוואה כפליות ודו־שלביות': 'שאלות השוואה כפליות, שאלות דו-שלביות',
    'זווית שטוחה/קהה/ישרה/חדה; מיון משולשים': 'זווית שטוחה, זווית קהה, זווית ישרה וזווית חדה',
    'שטח מלבן; שעות ודקות': 'קריאת שעות ודקות בשעון מחוגים',
    'איסוף, ארגון, דיאגרמות': 'קריאה של נתונים מפיקטוגרם, איסוף נתונים ובנייה של פיקטוגרם',
    'מספרים עד מיליון; אלגוריתמים במאונך; סדר פעולות': 'הכרת המספרים הטבעיים בתחום המיליון',
    'שבר כחלק משלם — 1/2, 1/4, 1/8 מול תיבה 4/4': 'משמעות השבר כחלק משלם',
    'שבר כחלק מכמות; שמות שונים לשבר; השוואה; חיבור/חיסור שברים': 'שמות שונים לשבר',
    'מקבילים, מאונכים, מרובעים, שטח פנים': 'זיהוי וסרטוט של ישרים מקבילים',
    'יחידות אורך; זמן בלוח עברי/לועזי': 'מעבר בין יחידות אורך שונות',
    'כסף — חישובי קנייה ועודף': 'האם הכסף שברשותה יספיק',
    'טבלאות ודיאגרמות כולל שברים': 'קריאת נתונים מטבלה, איסוף נתונים והצגתם בטבלה',
    'מספרים גדולים ממיליון ו־0: מבנה עשרוני, קריאה, כתיבה והשוואה': 'הכרת המספרים הטבעיים, כולל מספרים הגדולים ממיליון',
    'ארבע פעולות החשבון עד מיליון; עיגול ואומדן': 'פעולות החשבון במספרים טבעיים עד מיליון',
    'ראשוניים ופריקים; פירוק לגורמים; סימני התחלקות': 'מספרים ראשוניים ומספרים פריקים',
    'הרחבה, צמצום והשוואה של שברים': 'הנושא צמצום והרחבה של שברים יילמד תחילה באמצעות המחשות שונות',
    'ייצוג שברים במודלים ועל ישר המספרים; השבר כמנה; חלק משלם': 'ייצוג שברים במודלים שונים',
    'חיבור וחיסור שברים במכנים שונים': 'חיבור וחיסור שברים ומספרים מעורבים בעלי מכנים זרים',
    'שבר מכמות': 'משמעות השבר כחלק מכמות',
    'שברים עשרוניים: ערך מקום, השוואה, מעבר משבר פשוט': 'הקשר בין ערך הספרה למיקומה במספר',
    'חיבור וחיסור שברים עשרוניים': 'חיבור וחיסור של שברים עשרוניים',
    'משולשים, גובה, שטח משולש ומקבילית': 'חישוב של שטח משולש',
    'גופים: פירמידות ישרות ומנסרות ישרות — תכונות ופריסות': 'פירמידות ישרות: תכונות ופריסות',
    'קריאה ופרשנות של דיאגרמות; שכיחות ושכיח': 'שכיחות וטבלת שכיחויות',
  };

  // א׳–ד׳ rows in the order of the official document: sorted by where the
  // row's quote first appears in Newprogramgrade<n>.pdf, with that PDF page
  // (pdftotext, 21.10.2026; re-checked by tools/verify-curriculum-quotes.js).
  // A row with no quote has no verified place and is listed last as 'לא אומת'.
  const OFFICIAL_ORDER = {
    'א': [
      ['ספירה עד 100 קדימה ואחורה ממספר כלשהו', 1],
      ['מנייה עד 100, קיבוץ ל־10', 2],
      ['כסף — מטבעות וסכומים', 3],
      ['ישר המספרים — מיקום מדויק ומקורב עד 100', 3],
      ['קריאה וכתיבה של מספרים, לוח מאה, שם־מספר', 3],
      ['סדרות דגמים צורניים + יצירת סדרה', 3],
      ['מצבי חיבור/חיסור מחיי יום־יום (איסוף, הוספה, הפרדה, גריעה)', 6],
      ['חיבור וחיסור בתחום 10 ואז 20; פירוקי 10; = משמאל; יותר משני מחוברים', 6],
      ['חיבור וחיסור בעשרות שלמות עד 100', 8],
      ['מיון מצולעים, קודקוד וצלע, פירוק והרכבה', 8],
      ['מדידת אורך (מתווך, ס״מ, סרגל)', 11],
      ['שעון אנלוגי בשעות שלמות', 12],
      ['דיאגרמת עמודות ופיקטוגרם', 13],
    ],
    'ב': [
      ['כסף — סכום בשטרות ובמטבעות, קנייה ועודף', 1],
      ['מספרים עד 1,000, מבנה עשרוני, זוגי/אי־זוגי', 1],
      ['שליטה בכפולות 2, 4, 5, 10', 5],
      ['חיבור וחיסור דו־ספרתי במאוזן ובמאונך עד 100', 6],
      ['חילוק לחלקים ולהכלה על אותם מספרים', 10],
      ['פירוק והרכבה של מצולעים; זווית ישרה', 14],
      ['נפח תיבות — מנייה של קוביות', 17],
      ['ס״מ, היקף, חצאי שעות', 17],
      ['טבלה, עמודות, פיקטוגרם', 18],
      ['דגמים ולופים: זיהוי והרחבת קבוצות שוות, כפל כחזרה מחזורית וחקר תבניות קצב', 18],
    ],
    'ג': [
      ['מספרים עד 10,000, מבנה עשרוני', 1],
      ['כסף — המרה בין שקלים לאגורות ולעשרות אגורות', 1],
      ['חיבור/חיסור במאוזן ובמאונך עד רבבה', 5],
      ['לוח כפל 10×10 (אחרי 2/4/5/10)', 7],
      ['שאלות השוואה כפליות ודו־שלביות', 8],
      ['חילוק עם שארית; כפל/חילוק ב־10, 100, 1,000', 9],
      ['זווית שטוחה/קהה/ישרה/חדה; מיון משולשים', 13],
      ['שטח מלבן; שעות ודקות', 19],
      ['איסוף, ארגון, דיאגרמות', 19],
      ['דגמים ולופים: לופים עם תנאי, ספירה מצטברת וחקר תבניות קצב', 19],
    ],
    'ד': [
      ['מספרים עד מיליון; אלגוריתמים במאונך; סדר פעולות', 1],
      ['כסף — חישובי קנייה ועודף', 10],
      ['שבר כחלק מכמות; שמות שונים לשבר; השוואה; חיבור/חיסור שברים', 11],
      ['שבר כחלק משלם — 1/2, 1/4, 1/8 מול תיבה 4/4', 11],
      ['מקבילים, מאונכים, מרובעים, שטח פנים', 16],
      ['יחידות אורך; זמן בלוח עברי/לועזי', 19],
      ['טבלאות ודיאגרמות כולל שברים', 21],
      ['דגמים ולופים: לופים במספרים גדולים וחקר תבניות קצב', 21],
    ],
    'ה': [
      ['מספרים גדולים ממיליון ו־0: מבנה עשרוני, קריאה, כתיבה והשוואה', 1],
      ['ארבע פעולות החשבון עד מיליון; עיגול ואומדן', 2],
      ['ראשוניים ופריקים; פירוק לגורמים; סימני התחלקות', 5],
      ['ייצוג שברים במודלים ועל ישר המספרים; השבר כמנה; חלק משלם', 8],
      ['הרחבה, צמצום והשוואה של שברים', 8],
      ['שבר מכמות', 8],
      ['חיבור וחיסור שברים במכנים שונים', 13],
      ['שברים עשרוניים: ערך מקום, השוואה, מעבר משבר פשוט', 15],
      ['חיבור וחיסור שברים עשרוניים', 18],
      ['משולשים, גובה, שטח משולש ומקבילית', 22],
      ['גופים: פירמידות ישרות ומנסרות ישרות — תכונות ופריסות', 29],
      ['קריאה ופרשנות של דיאגרמות; שכיחות ושכיח', 30],
    ],
  };

  // Bank standard (banks.js ST text) → start of the row topic, per grade. A
  // pair that is not here gets 'לא אומת' on its tag rather than a guess.
  // One standard text, written once. Each grade map holds its own section,
  // so the ד׳ value cannot be overwritten by the ה׳ value.
  const EQ_INEQ_STD = 'משוואות ואי־שוויונות — שני צדדים שווים, או צד אחד גדול יותר';
  const STANDARD_TOPIC = {
    'א': {
      'ספירה עד 100 קדימה ממספר כלשהו': 'ספירה עד 100',
      'ספירה אחורה עד 100 ממספר כלשהו': 'ספירה עד 100',
      'ספירת המשך בדילוגים של 2; ספירה אחורה מ־50 בדילוגים של 2': 'ספירה עד 100',
      'ספירת המשך מכל מספר שהוא כפולה של 5 בדילוגים של 5': 'ספירה עד 100',
      'מנייה — התאמת כמות למספר': 'מנייה עד 100',
      'קיבוץ לעשרות; התאמת כמות למספר עד 100': 'מנייה עד 100',
      'סדר המספרים — הבא והקודם': 'מנייה עד 100',
      'ישר המספרים — מיקום מדויק ומקורב; תשתית לחיבור/חיסור': 'ישר המספרים',
      'ישר המספרים — מיקום מקורב (הערכה) בין 0 ל־100': 'ישר המספרים',
      'חיבור בתחום העשר': 'חיבור וחיסור בתחום 10',
      'חיבור בתחום העשרים': 'חיבור וחיסור בתחום 10',
      'חיסור בתחום העשר': 'חיבור וחיסור בתחום 10',
      'חיסור בתחום העשרים': 'חיבור וחיסור בתחום 10',
      'פירוקי 10': 'חיבור וחיסור בתחום 10',
      'סימן השוויון כשוויון בין שני ביטויים': 'חיבור וחיסור בתחום 10',
      'חיבור עם יותר משני מחוברים': 'חיבור וחיסור בתחום 10',
      'חיבור וחיסור בעשרות שלמות עד 100': 'חיבור וחיסור בעשרות',
      'לוח המאה — עשרות ויחידות': 'קריאה וכתיבה',
      'סדרות דגמים צורניים וצליליים': 'סדרות דגמים',
      'שאלת מילים — איסוף (צירוף שתי קבוצות)': 'מצבי חיבור',
      'שאלת מילים — הפרדה (הסרה מקבוצה)': 'מצבי חיבור',
      'שאלת מילים — השוואה בין שתי כמויות': 'מצבי חיבור',
      'מיון מצולעים לפי מספר צלעות וקודקודים': 'מיון מצולעים',
      'פירוק מצולע בגזירה והרכבת מצולעים ממצולעים נתונים': 'מיון מצולעים',
      'זיהוי זווית ישרה': 'מיון מצולעים',
      'מדידת אורך ביחידות מתווכות ואז בס״מ': 'מדידת אורך',
      'קריאת שעון אנלוגי בשעות שלמות': 'שעון אנלוגי',
      'כסף — שקלים ואגורות, קנייה ועודף': 'כסף',
      'קריאת פיקטוגרם': 'דיאגרמת עמודות',
      'קריאת דיאגרמת עמודות': 'דיאגרמת עמודות',
    },
    'ב': {
      'מבנה עשרוני עד 1,000 — מאות/עשרות/יחידות, זוגי/אי־זוגי, השוואה': 'מספרים עד 1,000',
      'זוגי/אי־זוגי': 'מספרים עד 1,000',
      'חיבור דו־ספרתי במאונך': 'חיבור וחיסור דו־ספרתי',
      'חיסור דו־ספרתי במאונך': 'חיבור וחיסור דו־ספרתי',
      'חיבור דו־ספרתי עד 100, עם וללא מעבר עשרות': 'חיבור וחיסור דו־ספרתי',
      'חיסור דו־ספרתי עד 100, עם וללא מעבר עשרות': 'חיבור וחיסור דו־ספרתי',
      // The loops set (#1195) drills the א׳ patterns standard on the ב׳ row.
      'סדרות דגמים צורניים וצליליים': 'דגמים ולופים',
      // Review of א׳ standards in the ב׳ bank (#591): the ב׳ row they drill.
      'חיבור בתחום העשרים': 'חיבור וחיסור דו־ספרתי',
      'חיבור וחיסור בעשרות שלמות עד 100': 'חיבור וחיסור דו־ספרתי',
      'סימן השוויון כשוויון בין שני ביטויים': 'חיבור וחיסור דו־ספרתי',
      'חיבור עם יותר משני מחוברים': 'חיבור וחיסור דו־ספרתי',
      'שאלת מילים — איסוף (צירוף שתי קבוצות)': 'חיבור וחיסור דו־ספרתי',
      'שאלת מילים — הפרדה (הסרה מקבוצה)': 'חיבור וחיסור דו־ספרתי',
      'שאלת מילים — השוואה בין שתי כמויות': 'חיבור וחיסור דו־ספרתי',
      'כפולות 2, 4, 5 ו־10 עד סוף כיתה ב׳': 'שליטה בכפולות',
      'חילוק לחלקים': 'חילוק לחלקים',
      'חילוק להכלה': 'חילוק לחלקים',
      'מיון מצולעים לפי מספר צלעות וקודקודים': 'פירוק והרכבה',
      'זיהוי זווית ישרה': 'פירוק והרכבה',
      'היקף מצולע — סכום אורכי הצלעות': 'ס״מ, היקף',
      'חצאי שעות': 'ס״מ, היקף',
      'קריאת שעון אנלוגי בשעות שלמות': 'ס״מ, היקף',
      'מדידת אורך ביחידות מתווכות ואז בס״מ': 'ס״מ, היקף',
      'כסף — סכום בשטרות ובמטבעות, קנייה ועודף בשקלים': 'כסף',
      'כסף — שקלים ואגורות, קנייה ועודף': 'כסף',
      'פירוק מצולע והרכבת מצולע חדש מכל החלקים': 'פירוק והרכבה',
      'משקל ונפח — ק״ג וגרם, ליטר ומ״ל, נפח תיבה בקוביות': 'נפח תיבות',
      'קריאת טבלת נתונים': 'טבלה, עמודות',
      'קריאת פיקטוגרם': 'טבלה, עמודות',
      'קריאת דיאגרמת עמודות': 'טבלה, עמודות',
    },
    'ג': {
      'מספרים עד 10,000 — מבנה עשרוני והשוואה': 'מספרים עד 10,000',
      'מספרים עד 10,000 — קריאה, כתיבה והשוואה': 'מספרים עד 10,000',
      'חיבור וחיסור במאוזן ובמאונך עד רבבה': 'חיבור/חיסור',
      'לוח כפל 10×10 אחרי שליטה ב־2/4/5/10': 'לוח כפל',
      'חילוק לחלקים': 'לוח כפל',
      'חילוק להכלה': 'לוח כפל',
      'חילוק עם שארית': 'חילוק עם שארית',
      'כפל וחילוק ב־10, 100 ו־1,000': 'חילוק עם שארית',
      'השוואה כפלית — פי כמה': 'שאלות השוואה',
      'שאלת השוואה כפלית — פי כמה': 'שאלות השוואה',
      'שאלות מילוליות דו־שלביות': 'שאלות השוואה',
      'סדרות דגמים צורניים וצליליים': 'דגמים ולופים',
      'זווית חדה, ישרה, קהה ושטוחה': 'זווית שטוחה',
      'מיון משולשים לפי זוויות ולפי צלעות': 'זווית שטוחה',
      'שטח מלבן ביחידות ריבועיות': 'שטח מלבן',
      'שטח מלבן — שורות × עמודות': 'שטח מלבן',
      'שעות ודקות; משך זמן': 'שטח מלבן',
      'זמן — המרה בין דקות לשניות': 'שטח מלבן',
      'כסף — שקלים ואגורות, קנייה ועודף': 'כסף',
      'קריאת טבלת נתונים': 'איסוף, ארגון',
      'איסוף וארגון נתונים — מרשימה וסימני ספירה לטבלה': 'איסוף, ארגון',
      'קריאת פיקטוגרם': 'איסוף, ארגון',
      'קריאת דיאגרמת עמודות': 'איסוף, ארגון',
    },
    'ד': {
      'שבר כחלק משלם — 1/2, 1/4, 1/8 מול תיבה 4/4': 'שבר כחלק משלם',
      'ישרים מקבילים וישרים מאונכים': 'מקבילים',
      'מיון מרובעים — ריבוע, מלבן, מעוין, מקבילית, טרפז; אלכסונים': 'מקבילים',
      'תיבה וקובייה — פאות, מקצועות וקודקודים': 'מקבילים',
      'המרת יחידות — אורך, משקל ונפח': 'יחידות אורך',
      // ק״ג/ליטר exercises are grade ד׳ only (#751); same row as unit conversion.
      'משקל ונפח — ק״ג וגרם, ליטר ומ״ל, נפח תיבה בקוביות': 'יחידות אורך',
      'זמן — יממות, שבועות, חודשים ושנים': 'יחידות אורך',
      'כסף — שקלים ואגורות, קנייה ועודף': 'כסף',
      'סדרות דגמים צורניים וצליליים': 'דגמים ולופים',
      'מספרים עד מיליון — מבנה עשרוני, השוואה ועיגול': 'מספרים עד מיליון',
      'חיבור וחיסור בתחום המיליון, גם במאונך': 'מספרים עד מיליון',
      'כפל וחילוק במספר חד־ספרתי, גם במאונך; סימני התחלקות': 'מספרים עד מיליון',
      'סדר פעולות החשבון, כולל סוגריים': 'מספרים עד מיליון',
      [EQ_INEQ_STD]: 'מספרים עד מיליון',
      'שבר כחלק מכמות — מציאת הכמות החלקית': 'שבר כחלק מכמות',
      'שמות שונים לשבר והשוואה בין שברים': 'שבר כחלק מכמות',
      'חיבור וחיסור שברים במכנים שווים או כשמכנה אחד כפולה של השני': 'שבר כחלק מכמות',
      'מספרים מעורבים ושברים גדולים מ־1': 'שבר כחלק מכמות',
      'שטח פנים של תיבה': 'מקבילים',
      'קריאת טבלת נתונים': 'טבלאות ודיאגרמות',
      'קריאת דיאגרמת עמודות': 'טבלאות ודיאגרמות',
      'קריאת דיאגרמת עוגה': 'טבלאות ודיאגרמות',
    },
    'ה': {
      'מחלקים, מספרים ראשוניים ופריקים': 'ראשוניים',
      'כפולה משותפת קטנה ביותר': 'ראשוניים',
      'שברים שקולים — הרחבה, צמצום והשוואה': 'הרחבה, צמצום',
      'חיבור וחיסור שברים, גם במכנים שונים': 'חיבור וחיסור שברים במכנים',
      'מספרים מעורבים — מעבר לשבר לא אמיתי וחזרה, חיבור וחיסור': 'חיבור וחיסור שברים במכנים',
      'שבר מכמות': 'שבר מכמות',
      'שברים עשרוניים — ערך המקום, השוואה ומעבר משבר פשוט': 'שברים עשרוניים:',
      'חיבור וחיסור שברים עשרוניים': 'חיבור וחיסור שברים עשרוניים',
      'קריאת דיאגרמת עמודות': 'קריאה ופרשנות',
      'מספרים גדולים ממיליון — מבנה עשרוני, קריאה, כתיבה והשוואה': 'מספרים גדולים ממיליון',
      'ארבע פעולות החשבון עד מיליון, עיגול ואומדן': 'ארבע פעולות',
      [EQ_INEQ_STD]: 'ארבע פעולות',
      'מספרים ראשוניים ופריקים, פירוק לגורמים, סימני התחלקות': 'ראשוניים',
      'ייצוג שברים במודלים ועל ישר המספרים; השבר כמנה': 'ייצוג שברים',
      'גובה במשולש ושטח משולש': 'משולשים, גובה',
      'גובה במקבילית ושטח מקבילית': 'משולשים, גובה',
      'היקף מצולע — סכום אורכי הצלעות': 'משולשים, גובה',
      'פירמידות ומנסרות ישרות — פאות, מקצועות, קודקודים ופריסות': 'גופים',
      'שכיחות, טבלת שכיחויות ושכיח': 'קריאה ופרשנות',
      'קריאת דיאגרמת עוגה': 'קריאה ופרשנות',
      'קריאת פיקטוגרם': 'קריאה ופרשנות',
    },
  };

  // A grade kept in its own file (src/lib/curriculum/grade<n>.js) brings its
  // rows, quotes, official order and bank standards; pages load it first.
  const GRADE_FILES = (typeof module === 'object' && module.exports)
    ? [require('./curriculum/grade6')]
    : [typeof globalThis !== 'undefined' && globalThis.MM_GRADE6];
  GRADE_FILES.forEach(function (f) {
    if (!f || !Array.isArray(f.rows)) return;
    f.rows.forEach(function (r) {
      const bullets = r.bullets.map(function (b) { return b[0]; });
      MATRIX.push({ grade: f.grade, strand: r.strand, topic: r.topic, status: r.status, note: r.note, bullets: bullets });
      OFFICIAL_QUOTE[r.topic] = r.quote;
    });
    OFFICIAL_ORDER[f.grade] = f.order.map(function (t) {
      return [t, f.rows.find(function (r) { return r.topic === t; }).page];
    });
    STANDARD_TOPIC[f.grade] = Object.assign({}, f.standards);
    Object.keys(f.ST).forEach(function (k) { STANDARD_TOPIC[f.grade][f.ST[k][0]] = f.ST[k][1]; });
  });

  // Grade-ב׳ loops row (#1195): appended last so no existing row's
  // positional topicId moves; OFFICIAL_ORDER carries its teaching place.
  MATRIX.push({ topicId: 'g2-loops-patterns', grade: 'ב', strand: 'numbers', topic: 'דגמים ולופים: זיהוי והרחבת קבוצות שוות, כפל כחזרה מחזורית וחקר תבניות קצב', status: COVERED, note: 'סט הלופים של #1195: יחידה שחוזרת (זיהוי, ספירה, איבר חסר, השלמה) — היחידה היא תיבה במקצב (grade2Music, PATTERN)' });
  // Grade-ג׳ loops row (#1195): appended last so no existing row's
  // positional topicId moves; OFFICIAL_ORDER carries its teaching place.
  MATRIX.push({ topicId: 'g3-loops-patterns', grade: 'ג', strand: 'numbers', topic: 'דגמים ולופים: לופים עם תנאי, ספירה מצטברת וחקר תבניות קצב', status: COVERED, note: 'סט הלופים של #1195 לכיתה ג׳: יחידה של 3–5 (זיהוי, לופ עם תנאי, ספירה מצטברת, איבר חסר, השלמה) — היחידה היא תיבה במקצב (grade3Music, PATTERN)' });
  // Grade-ד׳ loops row (#1195): appended last so no existing row's
  // positional topicId moves; OFFICIAL_ORDER carries its teaching place.
  MATRIX.push({ topicId: 'g4-loops-patterns', grade: 'ד', strand: 'numbers', topic: 'דגמים ולופים: לופים במספרים גדולים וחקר תבניות קצב', status: COVERED, note: 'סט הלופים של #1195 לכיתה ד׳: יחידה של 3–5 (זיהוי, לופ עם תנאי, ספירה מצטברת במספרים גדולים, איבר חסר, השלמה) — היחידה היא תיבה במקצב (grade4Music, PATTERN)' });

  function gradeNumber(grade) {
    return ['א', 'ב', 'ג', 'ד', 'ה', 'ו'].indexOf(grade) + 1;
  }

  function officialPdf(grade) {
    const n = gradeNumber(grade);
    return n > 0 ? OFFICIAL_PDF + n + '.pdf' : OFFICIAL_PAGE;
  }

  // A row moved for teaching order keeps the id it had (#591): pace.js and
  // saved progress use the ids.
  MATRIX.forEach(function (row, index) {
    row.topicId = row.topicId || 'mm-cur-' + index;
    row.quote = OFFICIAL_QUOTE[row.topic] || null;
    row.verified = !!row.quote;
    row.sourceUrl = officialPdf(row.grade);
  });

  // The official section a bank item belongs to, for the tag on the exercise.
  function sectionForItem(item) {
    if (!item || gradeNumber(item.grade) < 1) return null;
    const prefix = (STANDARD_TOPIC[item.grade] || {})[item.standard];
    const row = prefix ? MATRIX.find(function (r) {
      return r.grade === item.grade && r.topic.indexOf(prefix) === 0;
    }) : null;
    return {
      grade: item.grade,
      topic: row ? row.topic : null,
      quote: row ? row.quote : null,
      verified: !!(row && row.verified),
      url: officialPdf(item.grade),
      label: row && row.verified ? row.topic : UNVERIFIED_HE,
    };
  }

  // Share of the grade's rows: covered, partial, and how many are verified.
  function coveragePercent(grade) {
    const s = summaryForGrade(grade);
    const rows = rowsForGrade(grade);
    const pct = function (n) { return s.total ? Math.round(100 * n / s.total) : 0; };
    return {
      grade: grade,
      total: s.total,
      covered: pct(s.covered),
      partial: pct(s.partial),
      gap: pct(s.gap),
      verified: rows.filter(function (r) { return r.verified; }).length,
    };
  }

  function programGrades() {
    return grades().filter(function (g) { return OFFICIAL_ORDER[g]; });
  }

  // The grade's rows in the official order, each with a link to its page in
  // the official PDF and the bank items whose tag names that row. Items are
  // passed in (banks.js itemsForGrade) so this file keeps no bank dependency.
  function programForGrade(grade, items) {
    const order = OFFICIAL_ORDER[grade] || [];
    const placed = order.map(function (o) {
      return MATRIX.find(function (r) { return r.grade === grade && r.topic === o[0] && r.verified; });
    });
    const rest = rowsForGrade(grade).filter(function (r) { return placed.indexOf(r) < 0; });
    const list = Array.isArray(items) ? items : [];
    const tagged = list.map(function (it) { return { it: it, s: sectionForItem(it) }; });
    function entry(row, page) {
      const mine = tagged.filter(function (t) { return t.s && t.s.verified && t.s.topic === row.topic; });
      const skills = [];
      mine.forEach(function (t) {
        let g = skills.find(function (x) { return x.skill === t.it.skill; });
        if (!g) { g = { skill: t.it.skill, count: 0 }; skills.push(g); }
        g.count += 1;
      });
      return {
        topicId: row.topicId,
        topic: row.topic,
        strandHe: strandHe(row.strand),
        status: row.status,
        statusHe: statusHe(row.status),
        quote: row.quote,
        verified: page > 0,
        page: page || null,
        sourceUrl: page > 0 ? row.sourceUrl + '#page=' + page : row.sourceUrl,
        skills: skills,
        exerciseCount: mine.length,
      };
    }
    const rows = placed.map(function (r, i) { return r ? entry(r, order[i][1]) : null; }).filter(Boolean)
      .concat(rest.map(function (r) { return entry(r, 0); }));
    return {
      grade: grade,
      pdfUrl: officialPdf(grade),
      rows: rows,
      untagged: tagged.filter(function (t) { return !(t.s && t.s.verified); }).length,
    };
  }

  // Bank items of one row's grade whose tag names that row (for index.html?topic=).
  function itemsForTopic(id, items) {
    const row = topicById(id);
    if (!row) return [];
    return (Array.isArray(items) ? items : []).filter(function (it) {
      const s = sectionForItem(it);
      return s && s.verified && it.grade === row.grade && s.topic === row.topic;
    });
  }

  function isValidTopicId(id) {
    if (typeof id !== 'string' || !id) return false;
    return MATRIX.some(function (r) { return r.topicId === id; });
  }

  function topicById(id) {
    if (!isValidTopicId(id)) return null;
    return MATRIX.find(function (r) { return r.topicId === id; }) || null;
  }

  function statusHe(s) {
    return STATUS_HE[s] || s;
  }

  function strandHe(s) {
    if (typeof s !== 'string') return STRAND_HE.numbers;
    return STRAND_HE[s] || s;
  }

  function rowsForGrade(grade) {
    return MATRIX.filter(function (r) { return r.grade === grade; });
  }

  function gapTopicsForGrade(grade) {
    return rowsForGrade(grade).filter(function (r) { return r.status === GAP; });
  }

  function summaryForGrade(grade) {
    const rows = rowsForGrade(grade);
    const out = { grade: grade, total: rows.length, covered: 0, partial: 0, gap: 0 };
    rows.forEach(function (r) { out[r.status] += 1; });
    return out;
  }

  function coverageMatrix() {
    return MATRIX.map(function (r) {
      return {
        topicId: r.topicId,
        grade: r.grade,
        strand: r.strand,
        strandHe: strandHe(r.strand),
        topic: r.topic,
        status: r.status,
        statusHe: statusHe(r.status),
        note: r.note,
        quote: r.quote,
        verified: r.verified,
        sourceUrl: r.sourceUrl,
      };
    });
  }

  function grades() {
    return ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];
  }

  function getMastery() {
    if (typeof MM_MASTERY !== 'undefined') return MM_MASTERY;
    try { return typeof require === 'function' ? require('./mastery') : null; } catch (e) { return null; }
  }

  function getMeasure() {
    if (typeof globalThis !== 'undefined' && typeof globalThis.diagnoseMeasureError === 'function') return globalThis;
    try { return typeof require === 'function' ? require('./measure') : null; } catch (e) { return null; }
  }

  function getDecimalWorlds() {
    if (typeof globalThis !== 'undefined' && globalThis.MM_DECIMAL_WORLDS) return globalThis.MM_DECIMAL_WORLDS;
    try { return typeof require === 'function' ? require('./music/decimalWorlds') : null; } catch (e) { return null; }
  }

  function dataStrandTopics(grade) {
    const rows = grade ? rowsForGrade(grade) : MATRIX;
    return rows.filter(function (r) { return r.strand === 'data'; }).map(function (r) { return r.topic; });
  }

  function findRemediationRow(diagnosis, gradeHint) {
    if (!diagnosis) return null;
    const g = gradeHint || diagnosis.grade || null;
    const strand = diagnosis.strand;
    const prefix = diagnosis.topicPrefix || '';
    if (g && prefix) {
      const exact = MATRIX.find(function (r) {
        return r.grade === g && r.strand === strand && r.topic.indexOf(prefix) === 0;
      });
      if (exact) return exact;
    }
    if (prefix) {
      const byPrefix = MATRIX.find(function (r) {
        return r.strand === strand && r.topic.indexOf(prefix) === 0;
      });
      if (byPrefix) return byPrefix;
    }
    if (g) {
      const byGradeStrand = MATRIX.find(function (r) {
        return r.grade === g && r.strand === strand;
      });
      if (byGradeStrand) return byGradeStrand;
    }
    return MATRIX.find(function (r) { return r.strand === strand; }) || null;
  }

  function diagnoseRemediationEntry(entry) {
    if (!entry || typeof entry !== 'object') return null;
    const dec = getDecimalWorlds();
    const meas = getMeasure();
    const dDiag = dec && typeof dec.diagnoseDecimalError === 'function' ? dec.diagnoseDecimalError(entry) : null;
    const mDiag = meas && typeof meas.diagnoseMeasureError === 'function' ? meas.diagnoseMeasureError(entry) : null;
    if (dDiag && mDiag) {
      const isDecimal = entry.strand === 'decimals' || entry.strand === 'שברים עשרוניים'
        || entry.skill === 'decimals' || /\d+\.\d+|עשרוני|עשיריות|מאיות|אלפיות/.test(String(entry.prompt || ''));
      return isDecimal ? dDiag : mDiag;
    }
    return dDiag || mDiag || null;
  }

  function remediationTopicsForErrors(errors, opts) {
    const o = opts || {};
    const list = Array.isArray(errors) ? errors : [];
    const minCount = o.minCount != null ? Math.max(1, Math.round(Number(o.minCount)) || 1) : 2;
    const byPattern = Object.create(null);
    let totalErrors = 0;

    list.forEach(function (raw) {
      if (!raw || typeof raw !== 'object') return;
      if (raw.correct === true || raw.isCorrect === true) return;
      const entry = raw.item && typeof raw.item === 'object' ? Object.assign({}, raw.item, raw) : raw;
      const diag = diagnoseRemediationEntry(entry);
      if (!diag) return;
      const weight = Number.isFinite(Number(entry.count)) && Number(entry.count) > 0
        ? Math.round(Number(entry.count))
        : 1;
      totalErrors += weight;
      const key = diag.patternId;
      if (!byPattern[key]) {
        byPattern[key] = { diag: diag, count: 0, sample: entry };
      }
      byPattern[key].count += weight;
    });

    const steps = Object.keys(byPattern)
      .map(function (k) { return byPattern[k]; })
      .filter(function (bucket) { return bucket.count >= minCount; })
      .sort(function (a, b) { return b.count - a.count; })
      .map(function (bucket) {
        const diag = bucket.diag;
        const sec = sectionForItem(bucket.sample);
        const matchedBySec = sec && sec.verified
          ? MATRIX.find(function (r) { return r.grade === sec.grade && r.topic === sec.topic; })
          : null;
        const row = matchedBySec || findRemediationRow(diag, o.grade || diag.grade);
        const drill = Object.assign({}, diag.drill, {
          topicId: row ? row.topicId : null,
          topic: row ? row.topic : null,
          grade: (row && row.grade) || diag.grade,
          strandHe: row ? strandHe(row.strand) : strandHe(diag.strand),
          remediationId: diag.patternId,
          remediationNote: diag.drill.remediationNote || diag.remediationHe,
        });
        return {
          patternId: diag.patternId,
          strand: diag.strand,
          strandHe: row ? strandHe(row.strand) : strandHe(diag.strand),
          count: bucket.count,
          topicId: row ? row.topicId : null,
          topic: row ? row.topic : null,
          grade: (row && row.grade) || diag.grade,
          verified: !!(row && row.verified),
          sourceUrl: row ? row.sourceUrl : officialPdf(diag.grade),
          labelHe: diag.labelHe,
          misconceptionHe: diag.misconceptionHe,
          remediationHe: diag.remediationHe,
          drill: drill,
        };
      });

    const seenTopics = Object.create(null);
    const topics = [];
    steps.forEach(function (st) {
      if (st.topic && !seenTopics[st.topic]) {
        seenTopics[st.topic] = true;
        topics.push({ topicId: st.topicId, topic: st.topic, grade: st.grade, strand: st.strand, strandHe: st.strandHe });
      }
    });

    return {
      steps: steps,
      drills: steps.map(function (st) { return st.drill; }),
      topics: topics,
      totalErrors: totalErrors,
    };
  }

  function topicReviewPath(topicId, history, catalog) {
    const row = topicById(topicId);
    const mast = getMastery();
    const wrong = (Array.isArray(history) ? history : []).filter(function (h) {
      return h && !h.correct && !h.isCorrect;
    });
    const remediation = row
      ? remediationTopicsForErrors(wrong, { grade: row.grade, minCount: 2 })
      : null;
    if (row && mast && typeof mast.buildReviewPath === 'function') {
      const base = mast.buildReviewPath(history, catalog, { topic: row.topic, grade: row.grade, strand: row.strand });
      if (base && remediation && remediation.steps.length) {
        return Object.assign({}, base, { remediation: remediation });
      }
      return base;
    }
    if (row && remediation && remediation.steps.length) {
      return { topicId: row.topicId, topic: row.topic, grade: row.grade, remediation: remediation };
    }
    return null;
  }

  function curriculumRecommendation(history, catalog) {
    const mast = getMastery();
    if (mast && typeof mast.recommendNextUnit === 'function') {
      return mast.recommendNextUnit(history, catalog);
    }
    const row = MATRIX[0];
    return { topicId: row.topicId, topic: row.topic, grade: row.grade, strand: row.strand, reason: 'default' };
  }

  // Interactive Curriculum Mastery Explorer (grades א–ו, all official standards + rows).
  const PROGRESS_STATUS_HE = {
    not_started: 'טרם התחיל',
    in_progress: 'בתהליך',
    mastered: 'שליטה',
  };

  const MUSICAL_WORLDS_BY_STRAND = {
    numbers: {
      id: 'rhythm-pulse',
      nameHe: 'עולם המקצב וההדגשות',
      icon: '🥁',
      modelHe: 'ספירת פְעָמוֹת, קיבוץ לעשרות, דילוגים וקבוצות מקצב',
    },
    fractions: {
      id: 'note-bar-44',
      nameHe: 'עולם תיבת 4/4 ומשכי התווים',
      icon: '🎵',
      modelHe: 'חלוקת תיבה לחצאים, רבעים ושמיניות וחיבור משכי תווים',
    },
    decimals: {
      id: 'decimal-tempo',
      nameHe: 'עולם קנה־המידה העשרוני והטמפו',
      icon: '🎹',
      modelHe: 'עשיריות ומאיות של פַּעֲמָה, יחסי תדרים ותיבת המאה',
    },
    geometry: {
      id: 'shape-groove',
      nameHe: 'עולם הצורות, הזוויות והמעגל',
      icon: '🎻',
      modelHe: 'פינות כצלילים, צעדי היקף, גזרות ומעגל הקווינטות',
    },
    measure: {
      id: 'measure-layers',
      nameHe: 'עולם המדידות, הזמן והנפח',
      icon: '🎛️',
      modelHe: 'שעון כחצי תיבה, סרגל פְעָמוֹת ושכבות לופ לנפח',
    },
    data: {
      id: 'melody-data',
      nameHe: 'עולם הנתונים והמנגינות',
      icon: '📊',
      modelHe: 'עמודות, פיקטוגרם וממוצע כאורכי תווים וטמפו BPM',
    },
  };

  function getGrade6Module() {
    const g6 = GRADE_FILES[0];
    if (g6) return g6;
    if (typeof globalThis !== 'undefined' && globalThis.MM_GRADE6) return globalThis.MM_GRADE6;
    return null;
  }

  function musicalWorldForTopic(rowOrTopicId, standard) {
    const row = typeof rowOrTopicId === 'string' ? topicById(rowOrTopicId) : rowOrTopicId;
    if (!row) return Object.assign({}, MUSICAL_WORLDS_BY_STRAND.numbers);
    if (row.grade === 'ו') {
      const g6 = getGrade6Module();
      if (g6) {
        if (standard && typeof g6.musicWorldForStandard === 'function') {
          const byStd = g6.musicWorldForStandard(standard);
          if (byStd) return byStd;
        }
        if (typeof g6.musicWorldForTopic === 'function') {
          const byTopic = g6.musicWorldForTopic(row.topic);
          if (byTopic) return byTopic;
        }
      }
    }
    const base = MUSICAL_WORLDS_BY_STRAND[row.strand] || MUSICAL_WORLDS_BY_STRAND.numbers;
    return {
      id: base.id + '-' + gradeNumber(row.grade),
      nameHe: base.nameHe,
      icon: base.icon,
      modelHe: base.modelHe,
    };
  }

  function topicExerciseTarget(entry) {
    if (!entry) return null;
    const topicId = entry.topicId || '';
    const standard = entry.standard || '';
    const skill = entry.primarySkill || (Array.isArray(entry.skills) && entry.skills[0] ? entry.skills[0] : '');
    const params = [];
    if (topicId) params.push('topic=' + encodeURIComponent(topicId));
    if (skill) params.push('skill=' + encodeURIComponent(skill));
    if (standard) params.push('standard=' + encodeURIComponent(standard));
    return {
      topicId: topicId,
      grade: entry.grade || '',
      strand: entry.strand || '',
      standard: standard,
      skill: skill,
      indexHref: 'index.html' + (params.length ? '?' + params.join('&') : ''),
      pilotHref: '#topic/' + encodeURIComponent(topicId),
      musicalWorld: entry.musicalWorld || musicalWorldForTopic(entry, standard),
    };
  }

  function findRowForStandard(grade, standard) {
    const map = STANDARD_TOPIC[grade];
    if (!map) return null;
    const prefix = map[standard];
    if (!prefix) return null;
    return MATRIX.find(function (r) {
      return r.grade === grade && r.topic.indexOf(prefix) === 0;
    }) || null;
  }

  function explorerCatalog(opts) {
    const o = opts || {};
    const items = Array.isArray(o.items) ? o.items : null;
    const mode = o.mode === 'rows' ? 'rows' : 'standards';
    const entries = [];

    if (mode === 'rows') {
      const orderGrades = grades();
      orderGrades.forEach(function (g) {
        rowsForGrade(g).forEach(function (row) {
          const mine = items ? itemsForTopic(row.topicId, items) : [];
          const skills = [];
          mine.forEach(function (it) {
            if (it.skill && skills.indexOf(it.skill) < 0) skills.push(it.skill);
          });
          const mw = musicalWorldForTopic(row);
          const entry = {
            id: row.topicId,
            topicId: row.topicId,
            grade: row.grade,
            strand: row.strand,
            strandHe: strandHe(row.strand),
            topic: row.topic,
            standard: null,
            label: row.topic,
            status: row.status,
            statusHe: statusHe(row.status),
            verified: !!row.verified,
            sourceUrl: row.sourceUrl,
            exerciseCount: mine.length,
            skills: skills,
            primarySkill: skills[0] || '',
            musicalWorld: mw,
          };
          entry.target = topicExerciseTarget(entry);
          entries.push(entry);
        });
      });
      return entries;
    }

    if (items && items.length) {
      const seen = Object.create(null);
      const buckets = [];
      const bucketByKey = Object.create(null);
      grades().forEach(function (g) {
        items.forEach(function (it) {
          if (!it || it.grade !== g || !it.standard) return;
          const key = g + '||' + it.standard;
          if (!seen[key]) {
            seen[key] = true;
            const row = findRowForStandard(g, it.standard);
            const bucket = {
              grade: g,
              standard: it.standard,
              row: row,
              skills: [],
              count: 0,
            };
            buckets.push(bucket);
            bucketByKey[key] = bucket;
          }
          const b = bucketByKey[key];
          b.count += 1;
          if (it.skill && b.skills.indexOf(it.skill) < 0) b.skills.push(it.skill);
        });
      });
      buckets.forEach(function (b, idx) {
        const row = b.row;
        const strand = row ? row.strand : 'numbers';
        const mw = musicalWorldForTopic(row || { grade: b.grade, strand: strand, topic: b.standard }, b.standard);
        const entry = {
          id: (row ? row.topicId : 'mm-std-' + b.grade) + '-s' + idx,
          topicId: row ? row.topicId : null,
          grade: b.grade,
          strand: strand,
          strandHe: strandHe(strand),
          topic: row ? row.topic : b.standard,
          standard: b.standard,
          label: b.standard,
          status: row ? row.status : COVERED,
          statusHe: statusHe(row ? row.status : COVERED),
          verified: !!(row && row.verified),
          sourceUrl: row ? row.sourceUrl : officialPdf(b.grade),
          exerciseCount: b.count,
          skills: b.skills,
          primarySkill: b.skills[0] || '',
          musicalWorld: mw,
        };
        entry.target = topicExerciseTarget(entry);
        entries.push(entry);
      });
      return entries;
    }

    // Fallback without bank items: derive directly from STANDARD_TOPIC for all loaded grades.
    let seq = 0;
    grades().forEach(function (g) {
      const map = STANDARD_TOPIC[g];
      if (!map) return;
      Object.keys(map).forEach(function (std) {
        if (!/[א-ת]/.test(std)) return;
        const row = findRowForStandard(g, std);
        if (!row) return;
        const mw = musicalWorldForTopic(row, std);
        const entry = {
          id: row.topicId + '-s' + seq,
          topicId: row.topicId,
          grade: g,
          strand: row.strand,
          strandHe: strandHe(row.strand),
          topic: row.topic,
          standard: std,
          label: std,
          status: row.status,
          statusHe: statusHe(row.status),
          verified: !!row.verified,
          sourceUrl: row.sourceUrl,
          exerciseCount: 0,
          skills: [],
          primarySkill: '',
          musicalWorld: mw,
        };
        seq += 1;
        entry.target = topicExerciseTarget(entry);
        entries.push(entry);
      });
    });
    return entries;
  }

  function computeExplorerMastery(entries, history, items) {
    const list = Array.isArray(entries) ? entries : [];
    const hist = Array.isArray(history) ? history : [];
    const byItemId = Object.create(null);
    (Array.isArray(items) ? items : []).forEach(function (it) {
      if (it && it.id != null) byItemId[String(it.id)] = it;
    });

    const statsByStd = Object.create(null);
    const statsByTopicAll = Object.create(null);
    const statsByTopicOnly = Object.create(null);
    hist.forEach(function (h) {
      if (!h || typeof h !== 'object') return;
      const ok = h.correct === true || h.isCorrect === true;
      const ref = h.id != null ? byItemId[String(h.id)] : (h.itemId != null ? byItemId[String(h.itemId)] : null);
      const grade = h.grade || (ref && ref.grade) || null;
      const standard = h.standard || (ref && ref.standard) || null;
      let topicId = h.topicId || null;
      if (!topicId && grade && standard) {
        const row = findRowForStandard(grade, standard);
        if (row) topicId = row.topicId;
      }
      if (grade && standard) {
        const sk = grade + '||' + standard;
        if (!statsByStd[sk]) statsByStd[sk] = { attempts: 0, correct: 0 };
        statsByStd[sk].attempts += 1;
        if (ok) statsByStd[sk].correct += 1;
      }
      if (topicId) {
        if (!statsByTopicAll[topicId]) statsByTopicAll[topicId] = { attempts: 0, correct: 0 };
        statsByTopicAll[topicId].attempts += 1;
        if (ok) statsByTopicAll[topicId].correct += 1;
        if (!standard) {
          if (!statsByTopicOnly[topicId]) statsByTopicOnly[topicId] = { attempts: 0, correct: 0 };
          statsByTopicOnly[topicId].attempts += 1;
          if (ok) statsByTopicOnly[topicId].correct += 1;
        }
      }
    });

    return list.map(function (entry) {
      let bucket = null;
      if (entry.standard && entry.grade) {
        bucket = statsByStd[entry.grade + '||' + entry.standard]
          || (entry.topicId ? statsByTopicOnly[entry.topicId] : null);
      } else if (entry.topicId) {
        bucket = statsByTopicAll[entry.topicId] || null;
      }
      const attempts = bucket ? bucket.attempts : 0;
      const correct = bucket ? bucket.correct : 0;
      const masteryPct = attempts > 0 ? Math.round((100 * correct) / attempts) : 0;
      let progressStatus = 'not_started';
      if (attempts > 0) {
        progressStatus = (attempts >= 2 && masteryPct >= 80) ? 'mastered' : 'in_progress';
      }
      return Object.assign({}, entry, {
        attempts: attempts,
        correct: correct,
        masteryPct: masteryPct,
        progressStatus: progressStatus,
        progressStatusHe: PROGRESS_STATUS_HE[progressStatus],
      });
    });
  }

  function filterCurriculumExplorer(entries, filters) {
    const list = Array.isArray(entries) ? entries : [];
    const f = filters || {};
    const grade = f.grade && f.grade !== 'all' ? String(f.grade).trim() : '';
    const strand = f.strand && f.strand !== 'all' ? String(f.strand).trim() : '';
    const progressStatus = f.progressStatus && f.progressStatus !== 'all' ? String(f.progressStatus).trim() : '';
    const q = f.query ? String(f.query).trim().toLowerCase() : '';

    return list.filter(function (entry) {
      if (grade && entry.grade !== grade) return false;
      if (strand && entry.strand !== strand) return false;
      if (progressStatus && entry.progressStatus !== progressStatus) return false;
      if (q) {
        const hay = [
          entry.topic,
          entry.standard,
          entry.strandHe,
          entry.topicId,
          entry.musicalWorld && entry.musicalWorld.nameHe,
          entry.musicalWorld && entry.musicalWorld.modelHe,
        ].filter(Boolean).join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function summarizeCurriculumExplorer(entries) {
    const list = Array.isArray(entries) ? entries : [];
    const out = {
      total: list.length,
      mastered: 0,
      inProgress: 0,
      notStarted: 0,
      attempted: 0,
      overallMasteryPct: 0,
      byGrade: {},
      byStrand: {},
    };
    let pctSum = 0;
    list.forEach(function (e) {
      if (e.progressStatus === 'mastered') out.mastered += 1;
      else if (e.progressStatus === 'in_progress') out.inProgress += 1;
      else out.notStarted += 1;
      if (e.attempts > 0) out.attempted += 1;
      pctSum += e.masteryPct || 0;

      if (!out.byGrade[e.grade]) {
        out.byGrade[e.grade] = { grade: e.grade, total: 0, mastered: 0, inProgress: 0, notStarted: 0, masteryPct: 0, _sum: 0 };
      }
      const bg = out.byGrade[e.grade];
      bg.total += 1;
      if (e.progressStatus === 'mastered') bg.mastered += 1;
      else if (e.progressStatus === 'in_progress') bg.inProgress += 1;
      else bg.notStarted += 1;
      bg._sum += e.masteryPct || 0;

      if (!out.byStrand[e.strand]) {
        out.byStrand[e.strand] = { strand: e.strand, strandHe: e.strandHe, total: 0, mastered: 0, inProgress: 0, notStarted: 0, masteryPct: 0, _sum: 0 };
      }
      const bs = out.byStrand[e.strand];
      bs.total += 1;
      if (e.progressStatus === 'mastered') bs.mastered += 1;
      else if (e.progressStatus === 'in_progress') bs.inProgress += 1;
      else bs.notStarted += 1;
      bs._sum += e.masteryPct || 0;
    });
    out.overallMasteryPct = list.length ? Math.round(pctSum / list.length) : 0;
    Object.keys(out.byGrade).forEach(function (g) {
      const bg = out.byGrade[g];
      bg.masteryPct = bg.total ? Math.round(bg._sum / bg.total) : 0;
      delete bg._sum;
    });
    Object.keys(out.byStrand).forEach(function (s) {
      const bs = out.byStrand[s];
      bs.masteryPct = bs.total ? Math.round(bs._sum / bs.total) : 0;
      delete bs._sum;
    });
    return out;
  }

  function buildCurriculumExplorer(opts) {
    const o = opts || {};
    const catalog = explorerCatalog({ items: o.items, mode: o.mode });
    const withMastery = computeExplorerMastery(catalog, o.history, o.items);
    const filtered = filterCurriculumExplorer(withMastery, {
      grade: o.grade,
      strand: o.strand,
      progressStatus: o.progressStatus,
      query: o.query,
    });
    return {
      entries: filtered,
      allEntries: withMastery,
      summary: summarizeCurriculumExplorer(withMastery),
      filteredSummary: summarizeCurriculumExplorer(filtered),
      grades: grades(),
      strands: Object.keys(STRAND_HE).map(function (k) { return { id: k, nameHe: STRAND_HE[k] }; }),
      filters: {
        grade: o.grade || 'all',
        strand: o.strand || 'all',
        progressStatus: o.progressStatus || 'all',
        query: o.query || '',
      },
    };
  }

  return {
    COVERED: COVERED,
    PARTIAL: PARTIAL,
    GAP: GAP,
    STATUS_HE: STATUS_HE,
    STRAND_HE: STRAND_HE,
    PROGRESS_STATUS_HE: PROGRESS_STATUS_HE,
    MUSICAL_WORLDS_BY_STRAND: MUSICAL_WORLDS_BY_STRAND,
    MATRIX: MATRIX,
    statusHe: statusHe,
    strandHe: strandHe,
    rowsForGrade: rowsForGrade,
    summaryForGrade: summaryForGrade,
    coverageMatrix: coverageMatrix,
    grades: grades,
    isValidTopicId: isValidTopicId,
    topicById: topicById,
    gapTopicsForGrade: gapTopicsForGrade,
    OFFICIAL_PAGE: OFFICIAL_PAGE,
    SOURCE_READ: SOURCE_READ,
    UNVERIFIED_HE: UNVERIFIED_HE,
    officialPdf: officialPdf,
    sectionForItem: sectionForItem,
    coveragePercent: coveragePercent,
    OFFICIAL_ORDER: OFFICIAL_ORDER,
    programGrades: programGrades,
    programForGrade: programForGrade,
    itemsForTopic: itemsForTopic,
    dataStrandTopics: dataStrandTopics,
    remediationTopicsForErrors: remediationTopicsForErrors,
    topicReviewPath: topicReviewPath,
    curriculumRecommendation: curriculumRecommendation,
    musicalWorldForTopic: musicalWorldForTopic,
    topicExerciseTarget: topicExerciseTarget,
    explorerCatalog: explorerCatalog,
    computeExplorerMastery: computeExplorerMastery,
    filterCurriculumExplorer: filterCurriculumExplorer,
    summarizeCurriculumExplorer: summarizeCurriculumExplorer,
    buildCurriculumExplorer: buildCurriculumExplorer,
  };
});
