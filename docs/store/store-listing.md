# MelodyMath — מסמכי חנות ומדיניות פרטיות / Store listing & privacy policy

טיוטה לאישור הבעלים, מתוך issue #1188. שום דבר כאן לא מוגש ל־Play Console בלי אישור.
הקובץ מאחד את רישום החנות (עברית ואנגלית) ואת מדיניות הפרטיות (עברית ואנגלית).

---

# חלק 1 — רישום חנות / Store listing

## עברית

### שם האפליקציה (עד 30 תווים)

MelodyMath — חשבון דרך מוזיקה

### תיאור קצר (עד 80 תווים)

ילדים לומדים חשבון דרך קצב, צליל ומשחק — לפי תוכנית משרד החינוך.

### תיאור מלא (עד 4,000 תווים)

מתמטיקה ומוזיקה בנויות מאותם חומרים: ספירה, דפוסים, חלקים של שלם וקצב. MelodyMath הופכת את החיבור הזה לתרגול: כל תרגיל חשבון מוסבר בדרך מוזיקלית שמספרת בדיוק את המספרים של התרגיל עצמו — סופרים פעימות, מחלקים תיבות, בונים לופים ומחברים שברים של תווים.

**מה הילד עושה**
- פותר תרגילים לפי תוכנית הלימודים של משרד החינוך, כיתות א׳–ו׳: חיבור וחיסור, כפל וחילוק, שברים, גאומטריה, מדידות ועוד.
- שומע ומקיש קצב: חלק מהתרגילים נפתרים בנקישות לפי הטמפו, וחלקם בבניית תיבות מוזיקה משברים של תווים.
- מקבל הסבר לכל תרגיל — לא רק תשובה. ההסבר הוא דרך מוזיקלית על המספרים של אותו תרגיל.
- מתקדם בקצב שלו, עם משוב מיידי וניקוד.

**למי זה מתאים**
תלמידי כיתות א׳–ו׳, הורים שמתרגלים עם הילדים, ומורים שמחפשים דרך נוספת להסביר חשבון בכיתה.

**מה מיוחד**
- בלי פרסומות, בלי רכישות בתוך האפליקציה.
- בלי הרשמה ובלי איסוף מידע אישי — ההתקדמות נשמרת רק על המכשיר.
- עובד גם בלי אינטרנט, אחרי הטעינה הראשונה.
- חינם.

הגרסה המלאה בדפדפן: https://swissystem7.github.io/MelodyMath/

### מה חדש

גרסת בדיקה סגורה ראשונה של MelodyMath: תרגול חשבון לכיתות א׳–ו׳ דרך מוזיקה — תרגילי קצב, תיבות שברים, לופים והסבר מוזיקלי לכל תרגיל. נשמח למשוב מהבודקים על תקלות, על רמת הקושי ועל ההסברים.

### קטגוריה וקהל יעד

- קטגוריה: חינוך (Education)
- קהל יעד: ילדים, כיתות א׳–ו׳ — הצהרת "Designed for children" מחייבת עמידה במדיניות Families של Google Play.
- דירוג תוכן (IARC): אין אלימות, אין תוכן למבוגרים, אין רכישות.
- בטיחות נתונים (Data safety): לא נאספים נתונים (לאמת שוב לפני ההגשה, כנדרש ב־#1188).

## English

### App name (up to 30 characters)

MelodyMath — Math & Music

### Short description (up to 80 characters)

Kids learn math through rhythm, sound and play — following the school curriculum

### Full description (up to 4,000 characters)

Math and music are built from the same materials: counting, patterns, parts of a whole, and rhythm. MelodyMath turns that connection into practice: every math exercise is explained by a musical way that tells exactly the numbers of that exercise — counting beats, dividing bars, building loops, and adding fractions of notes.

**What the child does**
- Solves exercises that follow the Ministry of Education curriculum for grades 1–6: addition and subtraction, multiplication and division, fractions, geometry, measurement, and more.
- Hears and taps rhythm: some exercises are solved by tapping along with the tempo, others by building music bars out of note-value fractions.
- Gets an explanation for every exercise — not just an answer. The explanation is a musical way told on that exercise's own numbers.
- Progresses at their own pace, with immediate feedback and scoring.

**Who it is for**
Students in grades 1–6, parents practicing with their children, and teachers looking for another way to explain math in class.

**What makes it different**
- No ads, no in-app purchases.
- No sign-up and no personal data collection — progress is kept only on the device.
- Works offline after the first load.
- Free.

The full version in the browser: https://swissystem7.github.io/MelodyMath/

### What's new

First closed-test release of MelodyMath: math practice for grades 1–6 through music — rhythm exercises, fraction bars, loops, and a musical explanation for every exercise. Testers' feedback on bugs, difficulty, and the explanations is very welcome.

### Category and audience

- Category: Education
- Audience: children, grades 1–6 — declaring "Designed for children" requires compliance with Google Play's Families policy.
- Content rating (IARC): no violence, no adult content, no purchases.
- Data safety: no data collected (to be re-verified before submission, as required in #1188).

---

# חלק 2 — מדיניות פרטיות / Privacy policy

## אימות לפני פרסום — נבדק בקוד ב־31.12.2026

- [x] **שרת:** אין שרת של האפליקציה. האתר סטטי ומתארח ב־GitHub Pages; שום נתון מהתרגול לא נשלח אלינו.
- [x] **מדידה/אנליטיקה:** אין. אין Google Analytics או שירות מעקב כלשהו.
- [x] **רכיב חיצוני אחד — דיווח תקלות (Sentry), כבוי כרגע:** האפליקציה כוללת טוען Sentry (`src/lib/sentryLoader.js`), אבל בקוד ובהפצה הנוכחית ה־DSN הוא מציין־מקום (`__SENTRY_DSN__`), ובמצב הזה שום ספרייה לא נטענת ושום נתון לא יוצא מהמכשיר. רק אם בהפצה עתידית יוגדר DSN אמיתי, יישלחו דוחות תקלה טכניים ל־Sentry — בלי פרטים אישיים (sendDefaultPii כבוי), ושמות ילדים מהכיתה מושחרים מהדוחות בקוד. ספריית ה־SDK תיטען אז מ־browser.sentry-cdn.com.
- [x] **אחסון מקומי:** התקדמות התרגול, ניקוד, העדפות ותוויות כיתה (רשימת שמות שהמורה מזין/ה במכשיר) נשמרים ב־localStorage של הדפדפן בלבד, במפתחות `mm-who-v1` ו־`mm-roster-v1:*` ובמפתחות ההתקדמות של האפליקציה. שום דבר מזה לא עוזב את המכשיר.
- [x] **קישורים חיצוניים:** כפתור שיתוף פותח את WhatsApp רק כשהמשתמש לוחץ עליו; זה שיתוף שהמשתמש יוזם, לא איסוף מידע.

## עברית

**מדיניות פרטיות — MelodyMath**
עודכן לאחרונה: [תאריך]

MelodyMath היא אפליקציית תרגול חשבון לילדים דרך מוזיקה. האפליקציה פועלת בדפדפן ואינה דורשת הרשמה, חשבון משתמש או מסירת פרטים אישיים.

**איזה מידע נשמר:** התקדמות התרגול (אילו תרגילים נפתרו, ניקוד והעדפות) ותוויות כיתה שהמורה מזין/ה נשמרים מקומית במכשיר של המשתמש בלבד. המידע אינו נשלח לשרת שלנו ואינו משותף עם אף גורם.

**מידע שאנחנו לא אוספים:** אין איסוף של שם, כתובת דוא"ל, מיקום, אנשי קשר, תמונות או הקלטות. אין פרסומות ואין מעקב אחר התנהגות.

**דיווח תקלות:** כפי שהאפליקציה מופצת כעת, לא נשלח שום דיווח תקלה. האפליקציה כוללת מנגנון דיווח תקלות אופציונלי (Sentry) שיופעל רק אם יוגדר בהפצה; אם יופעל, יישלחו נתונים טכניים על תקלות בלבד, בלי פרטים אישיים ובלי שמות ילדים, ומדיניות זו תעודכן לפני ההפעלה.

**אירוח:** האתר מתארח ב־GitHub Pages. חברת GitHub עשויה לעבד נתוני חיבור טכניים (כגון כתובת IP) כחלק מהאירוח, לפי מדיניות הפרטיות שלה.

**ילדים:** האפליקציה מיועדת לילדים בליווי הורה או מורה. איננו אוספים מידע אישי מילדים.

**מחיקת מידע:** מחיקת נתוני האתר/האפליקציה מהמכשיר מוחקת את כל נתוני ההתקדמות.

**יצירת קשר:** [כתובת דוא"ל ליצירת קשר]

## English

**Privacy Policy — MelodyMath**
Last updated: [date]

MelodyMath is a math-practice app for children, taught through music. The app runs in the browser and does not require registration, a user account, or providing any personal details.

**What information is kept:** Practice progress (which exercises were solved, scores, and preferences) and class labels a teacher enters are stored locally on the user's device only. This information is not sent to our servers and is not shared with anyone.

**Information we do not collect:** We do not collect names, email addresses, location, contacts, photos, or recordings. There are no ads and no behavioral tracking.

**Crash reporting:** As currently distributed, the app sends no crash reports. The app includes an optional error-reporting mechanism (Sentry) that activates only if a deployment configures it; if activated, only technical error data is sent, with no personal details and no children's names, and this policy will be updated before activation.

**Hosting:** The site is hosted on GitHub Pages. GitHub may process technical connection data (such as IP addresses) as part of hosting, under its own privacy policy.

**Children:** The app is intended for children accompanied by a parent or a teacher. We do not collect personal information from children.

**Deleting information:** Clearing the site/app data from the device deletes all progress data.

**Contact:** [contact email address]
