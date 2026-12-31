# MelodyMath — שחרור ל־Play: חמשת הצעדים של אבירן

האפליקציה היא PWA ‏(manifest.webmanifest + ‏sw.js) על GitHub Pages; האריזה ל־Play היא TWA ‏(Bubblewrap) מהקונפיג שב־`android/twa-manifest.json`, והיא נבנית על המכונה של אבירן לפי `docs/android-release.md` — אין בריפו מפתח חתימה ואין AAB בנוי. חבילת התוכן ל־Play Console כבר מוכנה ב־`docs/store/store-listing.md` (רישום חנות ומדיניות פרטיות, עברית ואנגלית). המסמך הזה הוא רק החוליה שבין האריזה לחשבון. הודעת ההזמנה לבודקים ורשימת הדיווח שלהם מוכנות ב־`docs/play-testers.md`.

## חמשת הצעדים (כל אחד עושה אבירן בעצמו ב־Play Console)

1. **אימות זהות** — ב־Play Console, עם מסמך מזהה אישי. אין מה להעתיק מהקוד. **שאלה:** האם כבר בוצע לחשבון הזה?
2. **אימות מכשיר** — אימות טלפון/Android לפי מה שה־Console מבקש באותו רגע. אין מה להעתיק מהקוד. **שאלה:** האם כבר בוצע?
3. **הפעלת Play App Signing** — מופעל עם העלאת ה־AAB הראשונה (צעד 5): ה־Console מציע להפעיל אותו שם. אחרי ההפעלה מעתיקים את טביעת ה־SHA-256 מ־Release ← Setup ← App integrity ← Play app signing, ומדביקים אותה **בריפו השורש** (Swissystem7.github.io), בקובץ `apps/assetlinks.config.json`, ברשומה של melodymath, בשדה `sha256Fingerprint`. (הצורה שהרשומה צריכה לקבל נמצאת ב־`.well-known/assetlinks.json.example` בריפו הזה; גם טביעת מפתח ההעלאה מה־keystore של אבירן — `keytool -list` לפי `docs/android-release.md` — יכולה להירשם שם.) עד אז הרשומה pending: המחולל בשורש מדלג עליה ובדיקת ה־GATE שם נשארת אדומה — בכוונה.
4. **12 בודקים ל־Closed test** — ‏Testing ← Closed testing: יוצרים רשימת בודקים ומדביקים את כתובות האימייל שאבירן מספק. **שאלה:** מהי רשימת האימיילים? (לא קיימת בקוד; צריך 12 לפחות.) בחשבון אישי חדש ה־closed test הוא גם תנאי ל־Production: 12 בודקים ל־14 יום, לפי הכלל שה־Console מציג לסוג החשבון.
5. **העלאת ה־AAB** — ‏Release ← Closed testing (קודם; ל־Production רק אחרי ה־closed test): מעלים את קובץ ה־AAB שהאריזה בנתה על המכונה של אבירן (Bubblewrap, לפי `docs/android-release.md` צעדים 2–4). שם החבילה נקבע: **`com.swissystem.melodymath`** — רשום ב־`android/twa-manifest.json` וב־`.well-known/assetlinks.json.example`. שם החבילה קבוע מרגע יצירת האפליקציה ב־Console — לא משנים אותו.

## איפה קובץ ה־assetlinks חייב לשבת

Digital Asset Links נבדק מול **שורש הדומיין**: ‏`https://swissystem7.github.io/.well-known/assetlinks.json`. האתר של MelodyMath יושב בנתיב פרויקט (`/MelodyMath/`), וקובץ בתוך הריפו הזה **לא** יאומת משם. הקובץ חי בריפו **Swissystem7/swissystem7.github.io** ונבנה שם מקונפיג:

1. `apps/assetlinks.config.json` בריפו השורש — רשומה לכל אפליקציה (`app`, ‏`packageName`, ‏`sha256Fingerprint`). של TrainerHub כבר שם עם שם החבילה; של MelodyMath נוספת באותו קונפיג עם שם החבילה שלה, והטביעה נכנסת אליה בצעד 3.
2. `node tools/build-assetlinks.js` שם — בונה את `.well-known/assetlinks.json` מכל הרשומות המושלמות. רשומה פגומה = שגיאה קשה, לא נכתב כלום.
3. **אפליקציה נוספת:** מוסיפים רשומה נוספת באותו קונפיג (שם חבילה + הטביעה שלה), מריצים שוב את המחולל, ועושים commit לקונפיג ולפלט יחד. קובץ אחד בשורש משרת את כל האפליקציות של הדומיין.

ה־`.well-known/assetlinks.json.example` בריפו הזה נשאר דוגמה לצורת הרשומה של MelodyMath; המקור המחייב לאתר הוא קובץ השורש.
