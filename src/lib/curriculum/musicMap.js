// MelodyMath — the connection map: which musical part teaches which topic, א׳–ו׳.
//
// One row = one topic of a grade, the musical part whose structure IS the
// mathematical structure, and one concrete exercise. Shown by music-map.html.
// It is a map for adults: these rows are not in the exercise bank.
//
// Every row quotes a Ministry document, on the page named here (read 30.12.2026).
// תשפ"ז: א׳–ג׳ learn by the new programme, ד׳–ו׳ by the 2006 one. A topic that
// the programme in force places elsewhere says so in `note`; it is never hidden.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_MUSIC_MAP = api;
})(globalThis, function () {
  'use strict';
  const CHECKED = '30.12.2026';
  const GRADES = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];
  const COMPONENTS = {
    rhythm: 'מקצב',
    notes: 'ערכי תווים',
    loops: 'לופים',
    poly: 'פוליריתמיקה',
    pitch: 'מרווחים ותדרים',
    form: 'מבנה שיר',
  };
  const BASE = 'https://meyda.education.gov.il/files/';
  const PROGRAMMES = {
    2023: { he: 'התוכנית החדשה', pdf: function (n) { return BASE + 'Mazkirut_Pedagogit/math/primary-school/math2023/Newprogramgrade' + n + '.pdf'; } },
    2006: { he: 'תוכנית 2006', pdf: function (n) { return BASE + 'mazkirut_pedagogit/matematika/tochnyotlemud/kita' + n + '.pdf'; } },
  };

  // src: [programme, grade of the document, page, quote]
  const ROWS = [
    { id: 'add20', grade: 'א', topic: 'חיבור עד 20', component: 'rhythm',
      how: 'שתי קבוצות של פְּעָמוֹת, אחת בתוף ואחת בשייקר. כל הפְּעָמוֹת יחד הן הסכום.',
      ask: 'מקישים 8 פְּעָמוֹת בתוף ועוד 5 פְּעָמוֹת בשייקר. כמה פְּעָמוֹת נשמעו?', answer: '13 פְּעָמוֹת', math: '8 + 5 = 13',
      src: [2023, 'א', 6, 'חיבור וחיסור בתחום ה-20'] },
    { id: 'sub20', grade: 'א', topic: 'חיסור עד 20', component: 'rhythm',
      how: 'משתיקים פְּעָמוֹת מתוך משפט קצבי. מה שעדיין נשמע הוא ההפרש.',
      ask: 'במשפט יש 15 פְּעָמוֹת. משתיקים 6 מהן. כמה פְּעָמוֹת עדיין נשמעות?', answer: '9 פְּעָמוֹת', math: '15 − 6 = 9',
      src: [2023, 'א', 6, 'חיבור וחיסור בתחום ה-20'] },

    { id: 'mult', grade: 'ב', topic: 'כפל', component: 'loops',
      how: 'לופ הוא קבוצה שחוזרת. מספר החזרות כפול הפְּעָמוֹת בלופ הוא המכפלה.',
      ask: 'לופ של 4 פְּעָמוֹת מתנגן 5 פעמים. כמה פְּעָמוֹת נשמעו?', answer: '20 פְּעָמוֹת', math: '5 × 4 = 20',
      src: [2023, 'ב', 9, 'פעולות הכפל והחילוק'] },
    { id: 'div', grade: 'ב', topic: 'חילוק', component: 'loops',
      how: 'חותכים קטע ארוך ללופים שווים. מספר הלופים הוא המנה.',
      ask: 'בקטע יש 30 פְּעָמוֹת, ובכל לופ 5 פְּעָמוֹת. כמה לופים יש בקטע?', answer: '6 לופים', math: '30 : 5 = 6',
      src: [2023, 'ב', 10, 'חילוק לחלקים וחילוק להכלה'] },
    { id: 'place', grade: 'ב', topic: 'ערך מקום', component: 'form',
      how: 'בונים שיר בעשרות: פַּעֲמָה היא יחידה, תיבה היא 10 פְּעָמוֹת, בית הוא 10 תיבות, כלומר 100 פְּעָמוֹת.',
      ask: 'בשיר יש 2 בתים, 3 תיבות ו־7 פְּעָמוֹת. כמה פְּעָמוֹת בשיר?', answer: '237 פְּעָמוֹת', math: '200 + 30 + 7 = 237',
      src: [2023, 'ב', 2, 'ההיבט של ערך המקום'] },

    { id: 'unitfrac', grade: 'ג', topic: 'שברים פשוטים', component: 'notes',
      how: 'התיבה היא השלם. תו רבע ממלא חלק אחד מארבעה חלקים שווים בתיבה של 4/4.',
      ask: 'ארבעה תווי רבע ממלאים תיבה של 4/4. איזה חלק מהתיבה ממלא תו אחד?', answer: 'רבע מהתיבה', math: '1 : 4 = 1/4',
      src: [2023, 'ג', 9, 'מהווה הכנה לקראת לימוד שברים'],
      note: 'הקדמה: בתוכנית החדשה, שבתוקף השנה בכיתה ג׳, יש רק הכנה לשברים. לימוד השברים עצמו מתחיל בכיתה ד׳.' },
    { id: 'area', grade: 'ג', topic: 'שטח והיקף', component: 'loops',
      how: 'לוח לופים הוא מלבן: כל כלי הוא שורה וכל פַּעֲמָה היא עמודה. כל המשבצות הן השטח, והמסגרת סביב הלוח היא ההיקף.',
      ask: 'בלוח לופים יש 3 כלים ו־8 פְּעָמוֹת. כל משבצת היא ריבוע שצלעו 1 ס״מ. מה השטח ומה ההיקף של הלוח?', answer: 'שטח 24 סמ״ר, היקף 22 ס״מ', math: '3 × 8 = 24 ; 2 × (3 + 8) = 22',
      src: [2023, 'ג', 15, 'כדי להדגיש את ההבדל בין שטח להיקף'] },

    { id: 'frac', grade: 'ד', topic: 'שברים', component: 'notes',
      how: 'אורכי התווים הם שברים של תיבה. תיבה מלאה היא שלם אחד, ולכן השלמת תיבה היא השלמה לשלם.',
      ask: 'בתיבה של 4/4 יש תו חצי ותו רבע. איזה חלק מהתיבה חסר?', answer: 'רבע תיבה', math: '1 − (1/2 + 1/4) = 1/4',
      src: [2006, 'ד', 2, 'השבר כחלק מהשלם'] },
    { id: 'million', grade: 'ד', topic: 'מספרים עד מיליון', component: 'rhythm',
      how: 'מטרונום בקצב קבוע הופך מספר ענק למשך זמן, וכך מרגישים כמה גדול מיליון.',
      ask: 'מטרונום מקיש 100 פְּעָמוֹת בדקה. כמה דקות יעברו עד הפַּעֲמָה המיליון?', answer: '10,000 דקות, כמעט 7 ימים', math: '1,000,000 : 100 = 10,000',
      src: [2006, 'ד', 1, 'המספרים הטבעיים עד מיליון'] },
    { id: 'quads', grade: 'ד', topic: 'מרובעים', component: 'loops',
      how: 'מציירים לופ של 8 פְּעָמוֹת כמעגל עם 8 נקודות במרחקים שווים, ומחברים בקווים את הפְּעָמוֹת שמקישים בהן.',
      ask: 'מקישים בפְּעָמוֹת 1, 3, 5, 7 ומחברים אותן לפי הסדר. איזה מרובע נוצר? ואם מקישים בפְּעָמוֹת 1, 2, 5, 6?', answer: 'ריבוע, כי כל הקפיצות שוות. בפעם השנייה נוצר מלבן שאינו ריבוע', math: '2 + 2 + 2 + 2 = 8 ; 1 + 3 + 1 + 3 = 8',
      src: [2006, 'ד', 1, 'ריבוע ומלבן'] },

    { id: 'decimal', grade: 'ה', topic: 'שברים עשרוניים', component: 'rhythm',
      how: 'משך של פַּעֲמָה בשניות הוא 60 חלקי מספר הפְּעָמוֹת בדקה, ולרוב זה שבר עשרוני.',
      ask: 'בקצב של 75 פְּעָמוֹת בדקה כל פַּעֲמָה נמשכת 0.8 שנייה. כמה שניות נמשכות 3 פְּעָמוֹת?', answer: '2.4 שניות', math: '0.8 + 0.8 + 0.8 = 2.4',
      src: [2006, 'ה', 1, 'משמעות השבר העשרוני'] },
    { id: 'powers', grade: 'ה', topic: 'חזקות', component: 'pitch',
      how: 'כל עלייה באוקטבה מכפילה את התדר פי 2. כמה אוקטבות ברצף הן כפל חוזר ב־2, כלומר חזקה של 2.',
      ask: 'צליל בתדר 110 הרץ עולה 3 אוקטבות. מה התדר החדש?', answer: '880 הרץ', math: '110 × 2³ = 880',
      src: [2006, 'ד', 15, 'ככתיב מקוצר לכפל חוזר'],
      note: 'חזרה: בתוכנית 2006, שבתוקף השנה, חזקות נלמדות כבר בכיתה ד׳. בכיתה ה׳ משתמשים בעיקר בחזקות של 10.' },
    { id: 'mean', grade: 'ה', topic: 'ממוצע', component: 'form',
      how: 'לחלקי השיר יש אורכים שונים. הממוצע הוא האורך של כל חלק אם מחלקים את אותו שיר לחלקים שווים.',
      ask: 'פתיח של 4 תיבות, בית של 16, פזמון של 8 וסיום של 4. מה האורך הממוצע של חלק בשיר?', answer: '8 תיבות', math: '(4 + 16 + 8 + 4) : 4 = 8',
      src: [2006, 'ה', 13, 'חישוב ממוצע'] },

    { id: 'percent', grade: 'ו', topic: 'אחוזים', component: 'loops',
      how: 'לופ של משבצות הוא השלם, 100%. המשבצות שמשמיעות צליל הן האחוז.',
      ask: 'בלופ של 20 משבצות נשמעות 7 והשאר שקטות. איזה אחוז מהלופ נשמע?', answer: '35%', math: '7/20 = 35/100 = 35%',
      src: [2006, 'ו', 9, 'אחוז הוא שם אחר למאית'] },
    { id: 'ratio', grade: 'ו', topic: 'יחס', component: 'poly',
      how: 'בפוליריתם של 3 מול 2 יד ימין מקישה 3 פעמים בזמן שיד שמאל מקישה 2. בכל חזרה היחס נשאר 3:2.',
      ask: 'בפוליריתם של 3 מול 2 יד ימין הקישה 12 פעמים. כמה פעמים הקישה יד שמאל?', answer: '8 פעמים', math: '12 : 8 = 3 : 2',
      src: [2006, 'ו', 11, 'יחס מאפשר להשוות שני גדלים על פי מנתם'],
      note: 'לפי תוכנית 2006, שבתוקף השנה. בתוכנית החדשה של כיתה ו׳ יחס אינו נושא בפני עצמו.' },
    { id: 'circle', grade: 'ו', topic: 'מעגל', component: 'loops',
      how: 'לופ מצויר כמעגל: סיבוב שלם הוא ההיקף, והקשת בין שתי פְּעָמוֹת סמוכות היא חלק שווה ממנו.',
      ask: 'לופ של 8 פְּעָמוֹת מצויר על מעגל שקוטרו 40 ס״מ. מה אורך הקשת בין פַּעֲמָה לפַעֲמָה? (π ≈ 3.14)', answer: '15.7 ס״מ', math: '3.14 × 40 = 125.6 ; 125.6 : 8 = 15.7',
      src: [2006, 'ו', 21, 'מקובל לבטא את היקף המעגל'] },
    { id: 'data', grade: 'ו', topic: 'חקר נתונים', component: 'notes',
      how: 'סופרים כמה פעמים מופיע כל ערך תו במנגינה. זו טבלת שכיחויות, והתו הנפוץ ביותר הוא השכיח.',
      ask: 'במנגינה יש 10 שמיניות, 6 רבעים ו־4 חצאים. מהו ערך התו השכיח, ומה השכיחות היחסית של הרבעים?', answer: 'שמינית; השכיחות היחסית של הרבעים היא 30%', math: '10 + 6 + 4 = 20 ; 6/20 = 30%',
      src: [2006, 'ו', 19, 'שכיחות, שכיחות יחסית'] },
  ];

  // A row that cannot be shown whole stops here, not as an empty cell on the page.
  function prepareRow(r) {
    ['id', 'topic', 'how', 'ask', 'answer', 'math'].forEach(function (k) { if (!r[k]) throw new Error('music map: row ' + r.id + ' has no ' + k); });
    if (!GRADES.includes(r.grade)) throw new Error('music map: ' + r.id + ' has no grade');
    if (!Object.keys(COMPONENTS).includes(r.component)) throw new Error('music map: ' + r.id + ' has no musical part');
    const p = PROGRAMMES[r.src[0]];
    r.componentHe = COMPONENTS[r.component];
    r.quote = r.src[3];
    r.page = r.src[2];
    r.sourceHe = p.he + ', כיתה ' + r.src[1] + '׳, עמוד ' + r.page;
    r.sourceUrl = p.pdf(GRADES.indexOf(r.src[1]) + 1) + '#page=' + r.page;
    return Object.freeze(r);
  }
  ROWS.forEach(prepareRow);

  function rowsForGrade(grade) {
    return ROWS.filter(function (r) { return r.grade === grade; });
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  // Mathematics reads left to right inside the Hebrew page, one line per step.
  function mathHtml(math) {
    return math.split(' ; ').map(function (line) { return '<bdi class="math" dir="ltr">' + esc(line) + '</bdi>'; }).join('');
  }
  function rowHtml(r) {
    return '<tr role="row" data-topic="' + r.id + '">'
      + '<th scope="row" role="rowheader">' + esc(r.topic)
      + '<small>«' + esc(r.quote) + '» <a href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener">' + esc(r.sourceHe) + ' ↗</a></small>'
      + (r.note ? '<small class="map-note">' + esc(r.note) + '</small>' : '') + '</th>'
      + '<td role="cell" data-label="הרכיב המוזיקלי"><b class="part">' + esc(r.componentHe) + '</b><span>' + esc(r.how) + '</span></td>'
      + '<td role="cell" data-label="תרגיל לדוגמה"><span>' + esc(r.ask) + '</span><span class="ans"><b>תשובה:</b> ' + esc(r.answer) + '</span>' + mathHtml(r.math) + '</td></tr>';
  }
  function gradeHtml(grade) {
    if (!GRADES.includes(grade)) return '';
    return '<section class="grade-block" id="grade-' + (GRADES.indexOf(grade) + 1) + '" tabindex="-1"><h2>כיתה ' + grade + '׳</h2>'
      + '<table class="map-table" role="table" aria-label="מתמטיקה ומוזיקה בכיתה ' + grade + '׳"><thead role="rowgroup"><tr role="row">'
      + '<th scope="col" role="columnheader">נושא בתוכנית הלימודים</th><th scope="col" role="columnheader">הרכיב המוזיקלי שמלמד אותו</th><th scope="col" role="columnheader">תרגיל לדוגמה</th>'
      + '</tr></thead><tbody role="rowgroup">' + rowsForGrade(grade).map(rowHtml).join('') + '</tbody></table></section>';
  }

  return { CHECKED: CHECKED, GRADES: GRADES, esc: esc, COMPONENTS: COMPONENTS, ROWS: ROWS, prepareRow: prepareRow, rowsForGrade: rowsForGrade, gradeHtml: gradeHtml };
});
