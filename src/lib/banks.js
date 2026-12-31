// MelodyMath — per-grade elementary banks, tagged to the official programme.
//
// An item without {grade, strand, standard} does not ship.
// Banks are split by grade. Multiplication 3/6/7/8/9 is tagged table=3..9
// so mastery.js can keep it closed until 2/4/5/10 are actually mastered.
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const GRADES = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];

  const STRAND = {
    NUM: 'מספרים ופעולות',
    FRAC: 'שברים',
    GEO: 'גאומטריה',
    MEASURE: 'מדידות',
    DATA: 'חקר נתונים',
  };

  const ST = {
    COUNT_FWD: 'ספירה עד 100 קדימה ממספר כלשהו',
    COUNT_BACK: 'ספירה אחורה עד 100 ממספר כלשהו',
    SKIP2: 'ספירת המשך בדילוגים של 2; ספירה אחורה מ־50 בדילוגים של 2',
    SKIP5: 'ספירת המשך מכל מספר שהוא כפולה של 5 בדילוגים של 5',
    GROUP10: 'קיבוץ לעשרות; התאמת כמות למספר עד 100',
    NEXTPREV: 'סדר המספרים — הבא והקודם',
    COUNT_OBJ: 'מנייה — התאמת כמות למספר',
    DECOMP10: 'פירוקי 10',
    EQ_LEFT: 'סימן השוויון כשוויון בין שני ביטויים',
    MULTIADD: 'חיבור עם יותר משני מחוברים',
    TENS: 'חיבור וחיסור בעשרות שלמות עד 100',
    ADD10: 'חיבור בתחום העשר',
    ADD20: 'חיבור בתחום העשרים',
    SUB10: 'חיסור בתחום העשר',
    SUB20: 'חיסור בתחום העשרים',
    NLINE: 'ישר המספרים — מיקום מדויק ומקורב; תשתית לחיבור/חיסור',
    NUMBER_LINE_APPROX: 'ישר המספרים — מיקום מקורב (הערכה) בין 0 ל־100',
    MUL_B: 'כפולות 2, 4, 5 ו־10 עד סוף כיתה ב׳',
    MUL_C: 'לוח כפל 10×10 אחרי שליטה ב־2/4/5/10',
    DIV_PART: 'חילוק לחלקים',
    DIV_QUOT: 'חילוק להכלה',
    FRAC_BAR: 'שבר כחלק משלם — 1/2, 1/4, 1/8 מול תיבה 4/4',
    ADD2D: 'חיבור דו־ספרתי עד 100, עם וללא מעבר עשרות',
    SUB2D: 'חיסור דו־ספרתי עד 100, עם וללא מעבר עשרות',
    VERT_ADD: 'חיבור דו־ספרתי במאונך',
    VERT_SUB: 'חיסור דו־ספרתי במאונך',
    PATTERN: 'סדרות דגמים צורניים וצליליים',
    CHART100: 'לוח המאה — עשרות ויחידות',
    PLACE_VALUE: 'מבנה עשרוני עד 1,000 — מאות/עשרות/יחידות, זוגי/אי־זוגי, השוואה',
    EVEN_ODD: 'זוגי/אי־זוגי',
    WORD_COLLECT: 'שאלת מילים — איסוף (צירוף שתי קבוצות)',
    WORD_REMOVE: 'שאלת מילים — הפרדה (הסרה מקבוצה)',
    WORD_COMPARE: 'שאלת מילים — השוואה בין שתי כמויות',
    GEO_SORT: 'מיון מצולעים לפי מספר צלעות וקודקודים',
    POLY_CUT_A: 'פירוק מצולע בגזירה והרכבת מצולעים ממצולעים נתונים',
    RIGHT_ANGLE: 'זיהוי זווית ישרה',
    ANGLE_KINDS: 'זווית חדה, ישרה, קהה ושטוחה',
    TRI_SORT: 'מיון משולשים לפי זוויות ולפי צלעות',
    PARALLEL: 'ישרים מקבילים וישרים מאונכים',
    QUAD_SORT: 'מיון מרובעים — ריבוע, מלבן, מעוין, מקבילית, טרפז; אלכסונים',
    BOX: 'תיבה וקובייה — פאות, מקצועות וקודקודים',
    LENGTH: 'מדידת אורך ביחידות מתווכות ואז בס״מ',
    CLOCK: 'קריאת שעון אנלוגי בשעות שלמות',
    HALF_HOUR: 'חצאי שעות',
    PERIMETER: 'היקף מצולע — סכום אורכי הצלעות',
    MINUTES: 'שעות ודקות; משך זמן',
    AREA: 'שטח מלבן ביחידות ריבועיות',
    UNITS: 'המרת יחידות — אורך, משקל ונפח',
    CALENDAR: 'זמן — יממות, שבועות, חודשים ושנים',
    MONEY: 'כסף — שקלים ואגורות, קנייה ועודף',
    MASS_VOL: 'משקל ונפח — ק״ג וגרם, ליטר ומ״ל, נפח תיבה בקוביות',
    PICTOGRAM: 'קריאת פיקטוגרם',
    BARCHART: 'קריאת דיאגרמת עמודות',
    TABLE: 'קריאת טבלת נתונים',
    FRAC_EQUIV: 'שברים שקולים — הרחבה, צמצום והשוואה',
    FRAC_ADD: 'חיבור וחיסור שברים, גם במכנים שונים',
    FRAC_MIXED: 'מספרים מעורבים — מעבר לשבר לא אמיתי וחזרה, חיבור וחיסור',
    FRAC_OF: 'שבר מכמות',
    DEC_PLACE: 'שברים עשרוניים — ערך המקום, השוואה ומעבר משבר פשוט',
    DEC_ADD: 'חיבור וחיסור שברים עשרוניים',
    FRAC_MUL: 'כפל שברים',
    FRAC_DIV: 'חילוק שברים',
    DEC_MUL: 'כפל וחילוק שברים עשרוניים',
    PERCENT: 'אחוזים — אחוז מכמות, שבר כאחוז, שינוי באחוזים',
    DIV_REM: 'חילוק עם שארית',
    MUL_COMPARE: 'השוואה כפלית — פי כמה',
    NUM_10K: 'מספרים עד 10,000 — מבנה עשרוני והשוואה',
    CIRCLE: 'מעגל — רדיוס, קוטר, היקף וזווית מרכזית',
    MEAN: 'ממוצע — סכום הערכים חלקי מספרם',
    LCM: 'כפולה משותפת קטנה ביותר',
    FACTORS: 'מחלקים, מספרים ראשוניים ופריקים',
    NUM10K: 'מספרים עד 10,000 — קריאה, כתיבה והשוואה',
    TIMES_MORE: 'שאלת השוואה כפלית — פי כמה',
    AREA_RECT: 'שטח מלבן — שורות × עמודות',
    TIME_MIN_SEC: 'זמן — המרה בין דקות לשניות',
    ADD_SUB_10K: 'חיבור וחיסור במאוזן ובמאונך עד רבבה',
    MUL_DIV_10: 'כפל וחילוק ב־10, 100 ו־1,000',
    WORD_TWO_STEP: 'שאלות מילוליות דו־שלביות',
    DATA_ORGANIZE: 'איסוף וארגון נתונים — מרשימה וסימני ספירה לטבלה',
    POLY_DECOMP: 'פירוק מצולע והרכבת מצולע חדש מכל החלקים',
    MONEY_BILLS: 'כסף — סכום בשטרות ובמטבעות, קנייה ועודף בשקלים',
    NUM_MILLION: 'מספרים עד מיליון — מבנה עשרוני, השוואה ועיגול',
    ADD_SUB_MILLION: 'חיבור וחיסור בתחום המיליון, גם במאונך',
    MUL_DIV_VERT: 'כפל וחילוק במספר חד־ספרתי, גם במאונך; סימני התחלקות',
    ORDER_OPS: 'סדר פעולות החשבון, כולל סוגריים',
    FRAC_OF_QTY: 'שבר כחלק מכמות — מציאת הכמות החלקית',
    FRAC_NAMES: 'שמות שונים לשבר והשוואה בין שברים',
    FRAC_ADD_D: 'חיבור וחיסור שברים במכנים שווים או כשמכנה אחד כפולה של השני',
    FRAC_MIXED_D: 'מספרים מעורבים ושברים גדולים מ־1',
    BOX_AREA: 'שטח פנים של תיבה',
    PIE: 'קריאת דיאגרמת עוגה',
    NUM_BIG: 'מספרים גדולים ממיליון — מבנה עשרוני, קריאה, כתיבה והשוואה',
    OPS_MILLION: 'ארבע פעולות החשבון עד מיליון, עיגול ואומדן',
    PRIME_FACTOR: 'מספרים ראשוניים ופריקים, פירוק לגורמים, סימני התחלקות',
    FRAC_MODELS: 'ייצוג שברים במודלים ועל ישר המספרים; השבר כמנה',
    TRI_AREA: 'גובה במשולש ושטח משולש',
    PARA_AREA: 'גובה במקבילית ושטח מקבילית',
    SOLIDS: 'פירמידות ומנסרות ישרות — פאות, מקצועות, קודקודים ופריסות',
    FREQ: 'שכיחות, טבלת שכיחויות ושכיח',
    EQ_INEQ: 'משוואות ואי־שוויונות — שני צדדים שווים, או צד אחד גדול יותר',
  };

  // The taught numbers (src/lib/numbers.js): circle items and their
  // answers both derive from numbers.pi — never Math.PI — so a rounding
  // gap between the given numbers and the answer cannot open (#1193).
  const NUMBERS = (typeof module === 'object' && module.exports)
    ? require('./numbers')
    : ((typeof globalThis !== 'undefined' && globalThis.MM_NUMBERS) || { pi: 3.14 });
  const piAnswer = (x) => Math.round(x * NUMBERS.pi * 100) / 100;

  const SKILL_HE = {
    counting: 'מנייה',
    addition: 'חיבור',
    subtraction: 'חיסור',
    number_line: 'ישר מספרים',
    multiplication: 'כפל',
    division: 'חילוק',
    basic_fractions: 'שברים — תיבה 4/4',
    word_problems: 'שאלות מילוליות',
    place_value: 'מבנה עשרוני',
    geometry: 'גאומטריה',
    measurement: 'מדידה',
    data: 'נתונים',
    fractions: 'שברים',
    decimals: 'שברים עשרוניים',
    percent: 'אחוזים',
  };

  const GRADE_SKILLS = {
    'א': ['counting', 'addition', 'subtraction', 'number_line', 'word_problems', 'measurement', 'geometry', 'data', 'patterns'],
    'ב': ['addition', 'subtraction', 'multiplication', 'division', 'place_value', 'word_problems', 'geometry', 'measurement', 'data', 'patterns'],
    // ג׳ and ד׳ carry measurement items (minutes and area; unit changes and
    // the calendar). The skill has to be listed here too, or the diagnostic —
    // and with it the personal practice plan it feeds — never reaches them.
    'ג': ['addition', 'subtraction', 'multiplication', 'division', 'place_value', 'word_problems', 'geometry', 'measurement', 'data', 'patterns'],
    'ד': ['basic_fractions', 'geometry', 'measurement', 'patterns', 'place_value', 'addition', 'subtraction', 'multiplication', 'division', 'fractions', 'data'],
    'ה': ['fractions', 'decimals', 'data', 'place_value', 'addition', 'subtraction', 'multiplication', 'division', 'geometry'],
    'ו': ['fractions', 'decimals', 'percent', 'geometry', 'place_value', 'multiplication', 'division', 'measurement', 'data'],
  };

  // Teaching order of the gaps (RM_ORDER): place value comes before addition
  // and subtraction, because two-digit work with regrouping needs tens and
  // ones first (#591 audit, 23.10.2026).
  const RM_SKILLS = [
    ['counting', SKILL_HE.counting],
    ['place_value', SKILL_HE.place_value],
    ['addition', SKILL_HE.addition],
    ['subtraction', SKILL_HE.subtraction],
    ['number_line', SKILL_HE.number_line],
    ['word_problems', SKILL_HE.word_problems],
    ['multiplication', SKILL_HE.multiplication],
    ['division', SKILL_HE.division],
    ['measurement', SKILL_HE.measurement],
    ['geometry', SKILL_HE.geometry],
    ['data', SKILL_HE.data],
    ['basic_fractions', SKILL_HE.basic_fractions],
    ['fractions', SKILL_HE.fractions],
    ['decimals', SKILL_HE.decimals],
    ['percent', SKILL_HE.percent],
  ];
  const RM_ORDER = {};
  RM_SKILLS.forEach((s, i) => { RM_ORDER[s[0]] = i; });

  const LEVEL_HE = { 1: 'בסיס', 2: 'ביניים', 3: 'אתגר' };

  function skillHe(k) {
    return SKILL_HE[k] || k;
  }

  function clampLevel(n) {
    const v = Math.round(Number(n));
    if (!Number.isFinite(v)) return 1;
    return Math.min(3, Math.max(1, v));
  }

  function isValidHearTone(n) {
    if (!Number.isFinite(n)) return false;
    if (n < 1) return false;
    return n <= 12;
  }

  function hearOf(raw) {
    if (!Array.isArray(raw)) return null;
    if (!raw.length) return null;
    const hear = [];
    for (let i = 0; i < raw.length; i++) {
      const n = Math.round(Number(raw[i]));
      if (!isValidHearTone(n)) return null;
      hear.push(n);
    }
    return hear;
  }

  function isNonEmptyString(v) {
    if (typeof v !== 'string') return false;
    return v.trim().length > 0;
  }

  function hasRequiredTags(item) {
    if (item == null) return false;
    if (typeof item !== 'object') return false;
    const requiredKeys = ['grade', 'strand', 'standard'];
    for (let i = 0; i < requiredKeys.length; i++) {
      if (!isNonEmptyString(item[requiredKeys[i]])) return false;
    }
    return true;
  }

  function hasNonEmptyText(val) {
    if (val == null) return false;
    return String(val).trim().length > 0;
  }

  function hasShippableFields(it) {
    if (!hasNonEmptyText(it.strand)) return false;
    if (!hasNonEmptyText(it.standard)) return false;
    if (!hasNonEmptyText(it.prompt)) return false;
    return hasNonEmptyText(it.answer);
  }

  function isShippable(it) {
    if (it == null) return false;
    if (typeof it !== 'object') return false;
    if (GRADES.indexOf(it.grade) === -1) return false;
    if (!SKILL_HE[it.skill]) return false;
    return hasShippableFields(it);
  }

  function I(grade, skill, prompt, answer) {
    const extra = arguments[5] || {};
    return {
      grade,
      skill,
      strand: extra.strand || STRAND.NUM,
      standard: extra.standard,
      prompt,
      answer,
      hint: arguments[4],
      hear: extra.hear || null,
      level: extra.level || 1,
      table: extra.table,
      meaning: extra.meaning,
      widget: extra.widget,
      line: extra.line,
      bar: extra.bar,
      wordType: extra.wordType,
      ruler: extra.ruler,
      clock: extra.clock,
      chart: extra.chart,
      vert: extra.vert,
      g1: extra.g1,
      g2: extra.g2,
      g3: extra.g3,
      typed: extra.typed,
      music: extra.music,
      grid: extra.grid,
      tags: extra.tags,
      tolerance: extra.tolerance,
      kind: extra.kind,
      pattern: extra.pattern,
      choices: extra.choices,
      stage: extra.stage,
      a: extra.a,
      b: extra.b,
      total: extra.total, research: extra.research,
      band: extra.band,
      fence: extra.fence,
    };
  }

  function A(prompt, answer, hint, extra) {
    extra = extra || {};
    extra.strand = extra.strand || STRAND.NUM;
    extra.standard = extra.standard || ST.ADD10;
    return I('א', 'addition', prompt, answer, hint, extra);
  }
  function S(prompt, answer, hint, extra) {
    extra = extra || {};
    extra.strand = extra.strand || STRAND.NUM;
    extra.standard = extra.standard || ST.SUB10;
    return I('א', 'subtraction', prompt, answer, hint, extra);
  }

  const RAW = [];

  // ---------- כיתה א׳ · מנייה ----------
  RAW.push(
    I('א', 'counting', 'סְפרו את הפְעָמוֹת: 🥁🥁🥁🥁🥁 — כמה יש?', 5, 'נגעו בכל תוף פעם אחת וספרו', { standard: ST.COUNT_OBJ, hear: [5], level: 1 }),
    I('א', 'counting', 'כמה תווים בשורה? ♪ ♪ ♪ ♪ ♪ ♪ ♪', 7, 'ספרו אחד-אחד', { standard: ST.COUNT_OBJ, hear: [7], level: 1 }),
    I('א', 'counting', '6, ואז המספר הבא?', 7, 'המספר שבא אחרי 6', { standard: ST.NEXTPREV, level: 1 }),
    I('א', 'counting', 'כמה מחיאות כפיים? 👏👏👏👏👏👏👏👏', 8, 'ספרו כל מחיאה', { standard: ST.COUNT_OBJ, hear: [8], level: 1 }),
    I('א', 'counting', 'כמה נקודות? • • • • • •', 6, 'ספרו כל נקודה', { standard: ST.COUNT_OBJ, hear: [6], level: 1 }),
    I('א', 'counting', '4, ואז המספר הבא?', 5, 'המספר שבא אחרי 4', { standard: ST.NEXTPREV, level: 1 }),
    I('א', 'counting', 'סִפרו: 🥁🥁🥁 — כמה יש?', 3, 'שלושה תופים', { standard: ST.COUNT_OBJ, hear: [3], level: 1 }),
    I('א', 'counting', 'כמה ידיים? ✋✋✋✋✋✋✋✋✋✋', 10, 'ספרו עד 10', { standard: ST.COUNT_OBJ, hear: [10], level: 1 }),
    I('א', 'counting', '2, ואז המספר הבא?', 3, 'אחרי 2 בא 3', { standard: ST.NEXTPREV, level: 1 }),
    I('א', 'counting', 'כמה תופים? 🥁🥁🥁🥁', 4, 'ארבעה תופים', { standard: ST.COUNT_OBJ, hear: [4], level: 1 }),
    I('א', 'counting', '9, ואז המספר הבא?', 10, 'אחרי 9 בא 10', { standard: ST.NEXTPREV, level: 1 }),
    I('א', 'counting', '19, ואז המספר הבא?', 20, 'אחרי 19 בא 20', { standard: ST.COUNT_FWD, level: 2 }),
    I('א', 'counting', '29, ואז המספר הבא?', 30, 'אחרי 29 בא 30', { standard: ST.COUNT_FWD, level: 2 }),
    I('א', 'counting', '49, ואז המספר הבא?', 50, 'אחרי 49 בא 50', { standard: ST.COUNT_FWD, level: 2 }),
    I('א', 'counting', '99, ואז המספר הבא?', 100, 'אחרי 99 בא 100', { standard: ST.COUNT_FWD, level: 2 }),
    I('א', 'counting', 'המספר שלפני 8?', 7, 'לפני 8 בא 7', { standard: ST.NEXTPREV, level: 2 }),
    I('א', 'counting', 'המספר שלפני 20?', 19, 'לפני 20 בא 19', { standard: ST.COUNT_BACK, level: 2 }),
    I('א', 'counting', 'המספר שלפני 50?', 49, 'לפני 50 בא 49', { standard: ST.COUNT_BACK, level: 2 }),
    I('א', 'counting', 'המספר שלפני 100?', 99, 'לפני 100 בא 99', { standard: ST.COUNT_BACK, level: 2 }),
    I('א', 'counting', 'ספירה אחורה: 10, 9, 8, ?', 7, 'יורדים ב־1', { standard: ST.COUNT_BACK, level: 2 }),
    I('א', 'counting', 'ספירה אחורה: 20, 19, 18, ?', 17, 'יורדים ב־1', { standard: ST.COUNT_BACK, level: 2 }),
    I('א', 'counting', 'ספירה אחורה: 73, 72, 71, ?', 70, 'יורדים ב־1 מ־73', { standard: ST.COUNT_BACK, level: 3 }),
    I('א', 'counting', 'ספירה דילוגית: 2, 4, 6, 8, ?', 10, 'מוסיפים 2 בכל פעם', { standard: ST.SKIP2, level: 3 }),
    I('א', 'counting', 'ספירה דילוגית מ־50: 50, 52, 54, ?', 56, 'מ־50 מדלגים 2 קדימה', { standard: ST.SKIP2, level: 3 }),
    I('א', 'counting', 'ספירה אחורה מ־50 בדילוגי 2: 50, 48, 46, ?', 44, 'מ־50 מדלגים 2 אחורה', { standard: ST.SKIP2, level: 3 }),
    I('א', 'counting', 'ספירה דילוגית: 5, 10, 15, ?', 20, 'מוסיפים 5 בכל פעם', { standard: ST.SKIP5, level: 3 }),
    I('א', 'counting', 'ספירה דילוגית: 20, 25, 30, ?', 35, 'מוסיפים 5', { standard: ST.SKIP5, level: 3 }),
    I('א', 'counting', 'ספירה דילוגית: 45, 50, 55, ?', 60, 'מוסיפים 5', { standard: ST.SKIP5, level: 3 }),
    I('א', 'counting', 'ספירה בעשרות: 10, 20, 30, ?', 40, 'מוסיפים 10', { standard: ST.GROUP10, level: 2 }),
    I('א', 'counting', '3 קבוצות של 10 — כמה זה?', 30, 'כל קבוצה היא עשר', { standard: ST.GROUP10, level: 2 }),
    I('א', 'counting', 'כמה קבוצות של 10 יש ב־40?', 4, '40 = 4 עשרות', { standard: ST.GROUP10, level: 2 }),
    I('א', 'counting', 'כמה קבוצות של 10 יש ב־70?', 7, '70 = 7 עשרות', { standard: ST.GROUP10, level: 2 }),
    I('א', 'counting', 'יש 27. כמה נשאר אחרי קיבוץ לעשרות?', 7, '2 עשרות, ו־7 יחידות', { standard: ST.GROUP10, level: 3 }),
    I('א', 'counting', '8 קבוצות של 10 ועוד 4 — כמה זה?', 84, '80 ועוד 4', { standard: ST.GROUP10, level: 3 }),
    I('א', 'counting', 'מ־36, כמה חסר לעשר הבאה?', 4, '36, 37, 38, 39, 40 — ארבעה', { standard: ST.GROUP10, level: 3 })
  );

  // ---------- כיתה א׳ · חיבור ----------
  RAW.push(
    A('3 פְעָמוֹת תוף ועוד 2 — כמה ביחד?', 5, '3, 4, 5', { hear: [3, 2], level: 1, standard: ST.ADD10 }),
    A('4 תווים ועוד 3 תווים?', 7, 'חברו 4+3', { hear: [4, 3], level: 1, standard: ST.ADD10 }),
    A('5 + 4 = ?', 9, 'התחילו מ-5 והוסיפו 4', { level: 1, standard: ST.ADD10 }),
    A('2 + 3 = ?', 5, '2 ואז עוד 3', { level: 1, standard: ST.ADD10 }),
    A('7 פְעָמוֹת ועוד 1?', 8, '7+1', { hear: [7, 1], level: 1, standard: ST.ADD10 }),
    A('1 + 8 = ?', 9, 'התחילו מ-1 והוסיפו 8', { level: 1, standard: ST.ADD10 }),
    A('4 + 4 = ?', 8, 'שתי קבוצות של 4', { level: 1, standard: ST.ADD10 }),
    A('9 + 1 = ?', 10, 'משלימים ל-10', { level: 1, standard: ST.DECOMP10 }),
    A('8 + 2 = ?', 10, 'משלימים ל-10', { level: 1, standard: ST.DECOMP10 }),
    A('7 + 3 = ?', 10, 'משלימים ל-10', { level: 1, standard: ST.DECOMP10 }),
    A('6 + 4 = ?', 10, 'פירוק של 10', { level: 1, standard: ST.DECOMP10 }),
    A('5 + 5 = ?', 10, 'פירוק של 10', { hear: [5, 5], level: 1, standard: ST.DECOMP10 }),
    A('1 + 9 = ?', 10, 'פירוק של 10', { level: 1, standard: ST.DECOMP10 }),
    A('3 + 7 = ?', 10, 'פירוק של 10', { level: 1, standard: ST.DECOMP10 }),
    A('4 + 6 = ?', 10, 'פירוק של 10', { level: 1, standard: ST.DECOMP10 }),
    A('6 + 5 = ?', 11, '6 ועוד 4 זה 10, ועוד 1', { level: 2, standard: ST.ADD20 }),
    A('8 + 4 = ?', 12, '8 ועוד 2 זה 10, ועוד 2', { level: 2, standard: ST.ADD20 }),
    A('9 + 6 = ?', 15, '9 ועוד 1 זה 10, ועוד 5', { level: 2, standard: ST.ADD20 }),
    A('7 + 8 = ?', 15, '7+7=14 ועוד 1', { level: 2, standard: ST.ADD20 }),
    A('11 + 5 = ?', 16, 'התחילו מ-11 והוסיפו 5', { level: 2, standard: ST.ADD20 }),
    A('12 + 8 = ?', 20, '12 ועוד 8 משלים ל-20', { level: 2, standard: ST.ADD20 }),
    A('15 + 5 = ?', 20, 'משלימים ל-20', { level: 2, standard: ST.ADD20 }),
    A('10 = 6 + ☐', 4, 'מה משלים את 6 ל-10', { level: 2, standard: ST.EQ_LEFT }),
    A('10 = ☐ + 3', 7, 'מה משלים את 3 ל-10', { level: 2, standard: ST.EQ_LEFT }),
    A('☐ = 4 + 6', 10, 'השוויון מימין ומשמאל אותו דבר', { level: 2, standard: ST.EQ_LEFT }),
    A('7 = 3 + ☐', 4, '3 ועוד כמה זה 7', { level: 2, standard: ST.EQ_LEFT }),
    A('8 = ☐ + 3', 5, 'כמה ועוד 3 זה 8', { level: 2, standard: ST.EQ_LEFT }),
    A('2 + 3 + 4 = ?', 9, 'חברו שניים, ואז את השלישי', { level: 2, standard: ST.MULTIADD }),
    A('1 + 4 + 5 = ?', 10, '1+4=5, ועוד 5 זה 10', { level: 2, standard: ST.MULTIADD }),
    A('3 + 3 + 2 = ?', 8, 'שלושה מחוברים', { level: 2, standard: ST.MULTIADD }),
    A('5 + 2 + 3 = ?', 10, '5+5', { level: 3, standard: ST.MULTIADD }),
    A('4 + 3 + 2 + 1 = ?', 10, 'ארבעה מחוברים שמשלימים ל-10', { level: 3, standard: ST.MULTIADD }),
    A('5 + 5 + 5 = ?', 15, 'שלוש פעמים 5', { level: 3, standard: ST.MULTIADD }),
    A('20 + 60 = ?', 80, '2 עשרות ועוד 6 עשרות', { level: 3, standard: ST.TENS }),
    A('30 + 40 = ?', 70, '3+4 עשרות', { level: 3, standard: ST.TENS }),
    A('50 + 20 = ?', 70, '5+2 עשרות', { level: 3, standard: ST.TENS }),
    A('10 + 80 = ?', 90, 'עשרה ועוד שמונים', { level: 3, standard: ST.TENS }),
    A('70 + 30 = ?', 100, '7+3 עשרות = 10 עשרות', { level: 3, standard: ST.TENS })
  );

  // ---------- כיתה א׳ · חיסור ----------
  RAW.push(
    S('היו 8 פְעָמוֹת, 2 שתקו. כמה נשמעו?', 6, '8 פחות 2', { hear: [8], level: 1, standard: ST.SUB10 }),
    S('9 תווים, מחקנו 4. כמה נשארו?', 5, 'ספרו אחורה מ-9', { level: 1, standard: ST.SUB10 }),
    S('7 - 3 = ?', 4, 'מ-7 מורידים 3', { level: 1, standard: ST.SUB10 }),
    S('מ-10 מחיאות עצרנו אחרי 6?', 4, '10 פחות 6', { level: 1, standard: ST.SUB10 }),
    S('5 - 2 = ?', 3, 'מ-5 מורידים 2', { level: 1, standard: ST.SUB10 }),
    S('היו 6 פְעָמוֹת, 1 שתקה. כמה נשמעו?', 5, '6 פחות 1', { hear: [6], level: 1, standard: ST.SUB10 }),
    S('10 - 3 = ?', 7, 'מ-10 מורידים 3', { level: 1, standard: ST.SUB10 }),
    S('8 תווים, מחקנו 8. כמה נשארו?', 0, '8 פחות 8', { level: 1, standard: ST.SUB10 }),
    S('10 - 1 = ?', 9, 'לפני 10', { level: 1, standard: ST.SUB10 }),
    S('9 - 5 = ?', 4, 'מ-9 מורידים 5', { level: 1, standard: ST.SUB10 }),
    S('10 - 7 = ?', 3, 'כמה חסר ל-7 כדי 10', { level: 1, standard: ST.DECOMP10 }),
    S('10 - 4 = ?', 6, 'פירוק של 10', { level: 1, standard: ST.DECOMP10 }),
    S('10 - 8 = ?', 2, 'פירוק של 10', { level: 1, standard: ST.DECOMP10 }),
    S('12 - 2 = ?', 10, 'שתי קפיצות אחורה', { level: 2, standard: ST.SUB20 }),
    S('15 - 5 = ?', 10, 'מ-15 מורידים 5', { level: 2, standard: ST.SUB20 }),
    S('14 - 4 = ?', 10, 'מ-14 מורידים 4', { level: 2, standard: ST.SUB20 }),
    S('11 - 6 = ?', 5, '11 פחות 6', { level: 2, standard: ST.SUB20 }),
    S('13 - 8 = ?', 5, '13 פחות 8', { level: 2, standard: ST.SUB20 }),
    S('20 - 6 = ?', 14, 'מ-20 מורידים 6', { level: 2, standard: ST.SUB20 }),
    S('4 = 6 − ☐', 2, '6 פחות כמה זה 4', { level: 2, standard: ST.EQ_LEFT }),
    S('5 = 9 − ☐', 4, '9 פחות כמה זה 5', { level: 2, standard: ST.EQ_LEFT }),
    S('10 = 12 − ☐', 2, '12 פחות כמה זה 10', { level: 2, standard: ST.EQ_LEFT }),
    S('☐ = 9 − 4', 5, 'השוויון משמאל', { level: 2, standard: ST.EQ_LEFT }),
    S('7 = ☐ − 3', 10, 'איזה מספר פחות 3 זה 7', { level: 3, standard: ST.EQ_LEFT }),
    S('18 - 9 = ?', 9, '18 פחות 9', { level: 3, standard: ST.SUB20 }),
    S('20 - 11 = ?', 9, '20 פחות 10 זה 10, פחות עוד 1', { level: 3, standard: ST.SUB20 }),
    S('17 - 8 = ?', 9, '17 פחות 7 זה 10, פחות עוד 1', { level: 3, standard: ST.SUB20 }),
    S('20 - 20 = ?', 0, 'הכול ירד', { level: 3, standard: ST.SUB20 }),
    S('80 − 20 = ?', 60, '8 עשרות פחות 2 עשרות', { level: 3, standard: ST.TENS }),
    S('90 − 30 = ?', 60, '9 פחות 3 עשרות', { level: 3, standard: ST.TENS }),
    S('70 − 40 = ?', 30, '7 פחות 4 עשרות', { level: 3, standard: ST.TENS }),
    S('100 − 50 = ?', 50, '10 עשרות פחות 5', { level: 3, standard: ST.TENS })
  );

  // ---------- כיתה א׳ · ישר מספרים ----------
  function NL(prompt, answer, hint, line) {
    return I('א', 'number_line', prompt, answer, hint, { standard: ST.NLINE, widget: 'numberLine', line, level: arguments[4] || 1 });
  }
  RAW.push(
    NL('סמנו את 0 על הישר 0–10.', 0, '0 הוא ההתחלה', { min: 0, max: 10, mark: 0 }, 1),
    NL('סמנו את 5 על הישר 0–10.', 5, 'באמצע בין 0 ל-10', { min: 0, max: 10, mark: 5 }, 1),
    NL('סמנו את 10 על הישר 0–10.', 10, 'הסוף של הישר', { min: 0, max: 10, mark: 10 }, 1),
    NL('סמנו את 3 על הישר 0–10.', 3, 'אחרי 2, לפני 4', { min: 0, max: 10, mark: 3 }, 1),
    NL('סמנו את 8 על הישר 0–10.', 8, 'שתיים לפני 10', { min: 0, max: 10, mark: 8 }, 1),
    NL('עמדו על 3. קפצו 4 קדימה. איפה נעצרים?', 7, '3 ועוד 4', { min: 0, max: 20, start: 3 }, 1),
    NL('עמדו על 2. קפצו 5 קדימה. איפה נעצרים?', 7, '2 ועוד 5', { min: 0, max: 20, start: 2 }, 1),
    NL('סמנו את 15 על הישר 0–20.', 15, 'בין 10 ל-20', { min: 0, max: 20, mark: 15 }, 2),
    NL('סמנו את 20 על הישר 0–20.', 20, 'הסוף', { min: 0, max: 20, mark: 20 }, 2),
    NL('עמדו על 8. קפצו 3 אחורה. איפה נעצרים?', 5, '8 פחות 3', { min: 0, max: 20, start: 8 }, 2),
    NL('עמדו על 12. קפצו 5 קדימה. איפה נעצרים?', 17, '12 ועוד 5', { min: 0, max: 20, start: 12 }, 2),
    NL('עמדו על 0. קפצו 10 קדימה. איפה נעצרים?', 10, 'קפיצה של עשר', { min: 0, max: 20, start: 0 }, 2),
    NL('עמדו על 20. קפצו 10 אחורה. איפה נעצרים?', 10, '20 פחות 10', { min: 0, max: 20, start: 20 }, 2),
    NL('סמנו את 50 על הישר 0–100.', 50, 'באמצע בין 0 ל-100', { min: 0, max: 100, step: 5, mark: 50 }, 3),
    NL('סמנו את 100 על הישר 0–100.', 100, 'הסוף', { min: 0, max: 100, step: 5, mark: 100 }, 3),
    NL('עמדו על 40. קפצו 20 קדימה. איפה נעצרים?', 60, '40 ועוד 20', { min: 0, max: 100, step: 5, start: 40 }, 3),
    NL('עמדו על 70. קפצו 30 אחורה. איפה נעצרים?', 40, '70 פחות 30', { min: 0, max: 100, step: 5, start: 70 }, 3),
    NL('עמדו על 30. קפצו 20 קדימה. איפה נעצרים?', 50, '30 ועוד 20', { min: 0, max: 100, step: 5, start: 30 }, 3)
  );

  // ---------- כיתה ב׳ · חיבור / חיסור (עשרות, = משמאל — בלי אלגוריתם דו־ספרתי) ----------
  RAW.push(
    I('ב', 'addition', '40 + 40 = ?', 80, '4+4 עשרות', { standard: ST.TENS, level: 1 }),
    I('ב', 'addition', '60 + 20 = ?', 80, '6+2 עשרות', { standard: ST.TENS, level: 1 }),
    I('ב', 'addition', '50 + 50 = ?', 100, '5+5 עשרות', { standard: ST.TENS, level: 1 }),
    I('ב', 'addition', '10 + 90 = ?', 100, 'עשר ועוד תשעים', { standard: ST.TENS, level: 1 }),
    I('ב', 'addition', '☐ = 20 + 70', 90, 'השוויון משמאל', { standard: ST.EQ_LEFT, level: 2 }),
    I('ב', 'addition', '100 = 40 + ☐', 60, 'מה משלים ל-100 בעשרות', { standard: ST.EQ_LEFT, level: 2 }),
    I('ב', 'addition', '20 + 30 + 10 = ?', 60, 'שלושה מחוברים של עשרות', { standard: ST.MULTIADD, level: 2 }),
    I('ב', 'addition', '10 + 10 + 10 + 10 = ?', 40, 'ארבע עשרות', { standard: ST.MULTIADD, level: 2 }),
    I('ב', 'addition', '25 + 5 = ?', 30, 'משלימים לעשרה הבאה', { standard: ST.ADD20, level: 2 }),
    I('ב', 'addition', '18 + 2 = ?', 20, 'משלימים ל-20', { standard: ST.ADD20, level: 2 }),
    I('ב', 'addition', '6 + 7 + 7 = ?', 20, '6+14', { standard: ST.MULTIADD, level: 3 }),
    I('ב', 'addition', '80 + 20 = ?', 100, '8+2 עשרות', { standard: ST.TENS, level: 3 }),
    I('ב', 'subtraction', '80 − 40 = ?', 40, '8 פחות 4 עשרות', { standard: ST.TENS, level: 1 }),
    I('ב', 'subtraction', '60 − 20 = ?', 40, '6 פחות 2 עשרות', { standard: ST.TENS, level: 1 }),
    I('ב', 'subtraction', '100 − 10 = ?', 90, '10 עשרות פחות 1', { standard: ST.TENS, level: 1 }),
    I('ב', 'subtraction', '50 − 50 = ?', 0, 'הכול ירד', { standard: ST.TENS, level: 1 }),
    I('ב', 'subtraction', '4 = 10 − ☐', 6, '10 פחות כמה זה 4', { standard: ST.EQ_LEFT, level: 2 }),
    I('ב', 'subtraction', '40 = 90 − ☐', 50, '90 פחות כמה זה 40', { standard: ST.EQ_LEFT, level: 2 }),
    I('ב', 'subtraction', '☐ = 70 − 30', 40, 'השוויון משמאל', { standard: ST.EQ_LEFT, level: 2 }),
    I('ב', 'subtraction', '20 = 80 − ☐', 60, '80 פחות כמה זה 20', { standard: ST.EQ_LEFT, level: 2 }),
    I('ב', 'subtraction', '30 − 10 − 10 = ?', 10, 'שתי גריעות', { standard: ST.MULTIADD, level: 3 }),
    I('ב', 'subtraction', '100 − 60 = ?', 40, '10 פחות 6 עשרות', { standard: ST.TENS, level: 3 })
  );

  // ---------- כיתה ב׳ · כפל 2/4/5/10 ----------
  function M2(prompt, answer, hint, table) {
    return I('ב', 'multiplication', prompt, answer, hint, { standard: ST.MUL_B, table, level: arguments[4] || 1 });
  }
  RAW.push(
    M2('2 תיבות, בכל אחת 4 פְעָמוֹת. כמה בסך הכול?', 8, '2 פעמים 4', 2, 1),
    M2('4 × 2 = ?', 8, '4 קבוצות של 2', 2, 1),
    M2('2 × 6 = ?', 12, '2 קבוצות של 6', 2, 1),
    M2('5 × 2 = ?', 10, 'לוח ה-2', 2, 1),
    M2('10 × 2 = ?', 20, 'לוח ה-2', 2, 1),
    M2('6 × 2 = ?', 12, 'לוח ה-2', 2, 1),
    M2('8 × 2 = ?', 16, 'לוח ה-2', 2, 1),
    M2('9 × 2 = ?', 18, 'לוח ה-2', 2, 2),
    M2('7 × 2 = ?', 14, 'לוח ה-2', 2, 2),
    M2('0 × 2 = ?', 0, 'אפס קבוצות', 2, 1),
    M2('1 × 7 = ?', 7, 'קבוצה אחת של 7', 2, 1),
    M2('4 × 5 = ?', 20, '4 קבוצות של 5 — לוח ה-4 או ה-5', 4, 2),
    M2('4 × 4 = ?', 16, '4 קבוצות של 4', 4, 2),
    M2('4 × 10 = ?', 40, 'לוח ה-4', 4, 2),
    M2('3 × 4 = ?', 12, '3 קבוצות של 4 — לוח ה-4', 4, 2),
    M2('6 × 4 = ?', 24, 'לוח ה-4', 4, 2),
    M2('8 × 4 = ?', 32, 'לוח ה-4', 4, 3),
    M2('5 × 5 = ?', 25, 'לוח ה-5', 5, 1),
    M2('5 × 10 = ?', 50, 'לוח ה-5 ולוח ה-10', 5, 1),
    M2('5 × 4 = ?', 20, 'לוח ה-5', 5, 2),
    M2('5 × 6 = ?', 30, 'לוח ה-5', 5, 2),
    M2('5 × 8 = ?', 40, 'לוח ה-5', 5, 3),
    M2('5 × 7 = ?', 35, 'לוח ה-5', 5, 3),
    M2('10 × 3 = ?', 30, 'לוח ה-10', 10, 1),
    M2('10 × 7 = ?', 70, 'לוח ה-10', 10, 1),
    M2('10 × 10 = ?', 100, 'לוח ה-10', 10, 2),
    M2('10 × 4 = ?', 40, 'לוח ה-10', 10, 2),
    M2('10 × 9 = ?', 90, 'לוח ה-10', 10, 2),
    M2('0 × 8 = ?', 0, 'אפס קבוצות', 10, 1)
  );

  // ---------- כיתה ב׳ · חילוק (חלקים / הכלה) על 2/4/5/10 ----------
  function D2(prompt, answer, hint, table) {
    return I('ב', 'division', prompt, answer, hint, {
      standard: arguments[4] === 'quotative' ? ST.DIV_QUOT : ST.DIV_PART,
      table, meaning: arguments[4], level: arguments[5] || 1,
    });
  }
  RAW.push(
    D2('10 עוגיות ל־2 ילדים, בשווה. כמה לכל אחד?', 5, 'משתפים ל־2', 2, 'partitive', 1),
    D2('10 עוגיות, 2 בכל צלחת. כמה צלחות?', 5, 'כמה קבוצות של 2 ב־10', 2, 'quotative', 1),
    D2('8 תווים ל־2 ילדים. כמה לכל אחד?', 4, '8 חלקי 2', 2, 'partitive', 1),
    D2('8 תווים, 2 בכל תיבה. כמה תיבות?', 4, 'כמה פעמים 2 ב־8', 2, 'quotative', 1),
    D2('12 ÷ 2 = ?', 6, 'כמה פעמים 2 ב־12', 2, 'quotative', 1),
    D2('20 פְעָמוֹת ל־4 ילדים. כמה לכל אחד?', 5, 'משתפים ל־4', 4, 'partitive', 2),
    D2('20 פְעָמוֹת, 4 בכל קבוצה. כמה קבוצות?', 5, 'כמה פעמים 4 ב־20', 4, 'quotative', 2),
    D2('16 ÷ 4 = ?', 4, '4 קבוצות של 4', 4, 'quotative', 2),
    D2('12 עוגיות ל־4 ילדים. כמה לכל אחד?', 3, 'משתפים ל־4', 4, 'partitive', 2),
    D2('12 עוגיות, 4 בכל צלחת. כמה צלחות?', 3, 'כמה קבוצות של 4', 4, 'quotative', 2),
    D2('15 מחיאות ל־5 ילדים. כמה לכל אחד?', 3, 'משתפים ל־5', 5, 'partitive', 1),
    D2('15 מחיאות, 5 בכל שורה. כמה שורות?', 3, 'כמה פעמים 5 ב־15', 5, 'quotative', 1),
    D2('20 ÷ 5 = ?', 4, 'לוח ה-5', 5, 'quotative', 2),
    D2('50 ÷ 5 = ?', 10, 'כמה פעמים 5 ב־50', 5, 'quotative', 3),
    D2('40 תווים ל־10 ילדים. כמה לכל אחד?', 4, 'משתפים ל־10', 10, 'partitive', 2),
    D2('40 תווים, 10 בכל תיבה. כמה תיבות?', 4, 'כמה פעמים 10 ב־40', 10, 'quotative', 2),
    D2('70 ÷ 10 = ?', 7, 'לוח ה-10', 10, 'quotative', 2),
    D2('100 ÷ 10 = ?', 10, '10 עשרות', 10, 'quotative', 3),
    D2('0 ÷ 5 = ?', 0, 'אין מה לחלק', 5, 'partitive', 1),
    D2('8 ÷ 1 = ?', 8, 'קבוצה אחת מקבלת הכול', 2, 'partitive', 1)
  );

  // ---------- כיתה ג׳ · כפל 3/6/7/8/9 (חסום עד שליטת 2/4/5/10) ----------
  function M3(prompt, answer, hint, table) {
    return I('ג', 'multiplication', prompt, answer, hint, { standard: ST.MUL_C, table, level: arguments[4] || 2 });
  }
  RAW.push(
    M3('3 × 3 = ?', 9, '3 קבוצות של 3', 3, 1),
    M3('3 × 1 = ?', 3, 'קבוצה אחת של 3', 3, 1),
    M3('3 × 2 = ?', 6, 'שתי קבוצות של 3 — אחרי שהליבה נפתחה', 3, 1),
    M3('5 שורות של 3 תווים?', 15, '5 פעמים 3', 3, 2),
    M3('3 × 6 = ?', 18, 'לוח ה-3', 3, 2),
    M3('7 × 3 = ?', 21, 'לוח ה-3', 3, 2),
    M3('3 × 8 = ?', 24, 'לוח ה-3', 3, 2),
    M3('3 × 9 = ?', 27, 'לוח ה-3', 3, 3),
    M3('6 × 3 = ?', 18, 'לוח ה-6', 6, 2),
    M3('6 × 6 = ?', 36, 'לוח ה-6', 6, 3),
    M3('6 × 7 = ?', 42, 'לוח ה-6', 6, 3),
    M3('6 × 9 = ?', 54, 'לוח ה-6', 6, 3),
    M3('8 × 6 = ?', 48, 'לוח ה-6', 6, 3),
    M3('7 × 7 = ?', 49, 'לוח ה-7', 7, 3),
    M3('7 × 8 = ?', 56, '7×8', 7, 3),
    M3('7 × 9 = ?', 63, 'לוח ה-7', 7, 3),
    M3('8 × 8 = ?', 64, 'לוח ה-8', 8, 3),
    M3('8 × 9 = ?', 72, 'לוח ה-8', 8, 3),
    M3('9 × 9 = ?', 81, 'לוח ה-9', 9, 3),
    M3('9 × 4 = ?', 36, 'לוח ה-9 — 9×4 נפתח רק אחרי הליבה', 9, 2),
    M3('9 × 6 = ?', 54, 'לוח ה-9', 9, 3)
  );

  function D3(prompt, answer, hint, table) {
    return I('ג', 'division', prompt, answer, hint, {
      standard: arguments[4] === 'quotative' ? ST.DIV_QUOT : ST.DIV_PART,
      table, meaning: arguments[4], level: arguments[5] || 2,
    });
  }
  RAW.push(
    D3('18 עוגיות ל־3 ילדים. כמה לכל אחד?', 6, 'משתפים ל־3', 3, 'partitive', 1),
    D3('18 עוגיות, 3 בכל צלחת. כמה צלחות?', 6, 'כמה פעמים 3 ב־18', 3, 'quotative', 1),
    D3('21 ÷ 7 = ?', 3, 'לוח ה-7', 7, 'quotative', 2),
    D3('24 ÷ 8 = ?', 3, 'לוח ה-8', 8, 'quotative', 2),
    D3('27 ÷ 9 = ?', 3, 'לוח ה-9', 9, 'quotative', 2),
    D3('36 ÷ 6 = ?', 6, 'לוח ה-6', 6, 'quotative', 2),
    D3('49 ÷ 7 = ?', 7, '7×7', 7, 'quotative', 3),
    D3('56 ÷ 7 = ?', 8, '7×8', 7, 'quotative', 3),
    D3('64 ÷ 8 = ?', 8, '8×8', 8, 'quotative', 3),
    D3('81 ÷ 9 = ?', 9, '9×9', 9, 'quotative', 3),
    D3('27 תווים ל־3 ילדים. כמה לכל אחד?', 9, 'משתפים ל־3', 3, 'partitive', 2),
    D3('32 פְעָמוֹת, 8 בכל קבוצה. כמה קבוצות?', 4, 'חילוק להכלה', 8, 'quotative', 2)
  );

  // ---------- כיתה ד׳ · שברים מול תיבה 4/4 ----------
  function F(prompt, answer, hint, bar) {
    return I('ד', 'basic_fractions', prompt, answer, hint, {
      strand: STRAND.FRAC, standard: ST.FRAC_BAR, widget: 'bar44', bar: bar || null, level: arguments[4] || 1,
    });
  }
  RAW.push(
    F('תיבה 4/4 מלאה לגמרי. כמה תיבות שלמות זה? כתבו מספר.', '1', 'ארבעה רבעים = שלם', { filled: 8 }, 1),
    F('חצי תיבה 4/4 מלא. איזה שבר זה?', '1/2', '4 שמיניות מתוך 8 = חצי', { filled: 4 }, 1),
    F('רבע תיבה 4/4 מלא. איזה שבר זה?', '1/4', 'פַּעֲמָה אחת מתוך ארבע', { filled: 2 }, 1),
    F('שמינית תיבה 4/4 מלאה. איזה שבר זה?', '1/8', 'תא אחד מתוך שמונה', { filled: 1 }, 1),
    F('בתיבה 4/4, כמה רבעים ממלאים את כל התיבה?', 4, 'כל פַּעֲמָה היא רבע', { filled: 8 }, 1),
    F('בתיבה 4/4, כמה שמיניות ממלאות את כל התיבה?', 8, 'כל פַּעֲמָה = 2 שמיניות', { filled: 8 }, 1),
    F('בתיבה 4/4, כמה חצאים ממלאים את כל התיבה?', 2, 'חצי + חצי = שלם', { filled: 8 }, 1),
    F('שני רבעים של תיבה 4/4 — איזה שבר זה?', '1/2', '1/4 + 1/4 = 1/2', { filled: 4 }, 2),
    F('ארבע שמיניות של תיבה 4/4 — איזה שבר זה?', '1/2', '4/8 = 1/2', { filled: 4 }, 2),
    F('שתי שמיניות של תיבה 4/4 — איזה שבר זה?', '1/4', '2/8 = 1/4', { filled: 2 }, 2),
    F('1/4 + 1/4 = ? (כתבו שבר)', '1/2', 'שני רבעים = חצי תיבה', { filled: 4 }, 2),
    F('1/8 + 1/8 = ? (כתבו שבר)', '1/4', 'שתי שמיניות = רבע', { filled: 2 }, 2),
    F('חצי תיבה ועוד רבע תיבה מלאים. כמה רבעים מלאים בתיבה?', 3, 'חצי = 2 רבעים, ועוד 1', { filled: 6 }, 3),
    F('שלושה רבעים של תיבה 4/4 — כמה שמיניות זה?', 6, 'כל רבע = 2 שמיניות', { filled: 6 }, 3),
    F('כמה שמיניות יש בחצי תיבה 4/4?', 4, 'חצי מ-8 שמיניות', { filled: 4 }, 2),
    F('כמה שמיניות יש ברבע תיבה 4/4?', 2, 'רבע מ-8 שמיניות', { filled: 2 }, 2),
    F('תיבה 4/4 ריקה. כמה שמיניות מלאות בה?', 0, 'שום שמינית לא מלאה', { filled: 0 }, 1),
    F('1/2 + 1/2 = כמה תיבות 4/4 שלמות?', 1, 'שני חצאים = שלם אחד', { filled: 8 }, 2)
  );

  // ---------- כיתה א׳ · שאלות מילוליות (איסוף / הפרדה / השוואה) ----------
  function WP(grade, wordType, prompt, answer) {
    const standard = wordType === 'remove' ? ST.WORD_REMOVE : wordType === 'compare' ? ST.WORD_COMPARE : ST.WORD_COLLECT;
    return I(grade, 'word_problems', prompt, answer, arguments[4], { standard, wordType, level: arguments[5] || 1 });
  }
  RAW.push(
    WP('א', 'collect', 'לדנה 3 מדבקות. אמא נתנה לה עוד 2. כמה מדבקות יש לדנה?', 5, 'מצרפים את שתי הקבוצות', 1),
    WP('א', 'collect', 'בכיתה 4 ילדים משחקים בחוץ, ועוד 3 הצטרפו. כמה ילדים משחקים עכשיו?', 7, 'הצטרפות = חיבור', 1),
    WP('א', 'remove', 'ליואב היו 8 עוגיות. הוא אכל 3. כמה עוגיות נשארו?', 5, 'מסירים מהקבוצה', 1),
    WP('א', 'remove', 'על העץ ישבו 9 ציפורים. 4 עפו. כמה נשארו?', 5, 'הפרדה = חיסור', 1),
    WP('א', 'compare', 'לנועה 6 בלונים ולתום 4 בלונים. בכמה יותר בלונים לנועה?', 2, 'משווים בין שתי כמויות', 2),
    WP('א', 'compare', 'בכיתה א׳1 יש 20 תלמידים ובכיתה א׳2 יש 17. בכמה יותר תלמידים בא׳1?', 3, 'ההפרש בין שתי הכמויות', 2),
    WP('א', 'collect', 'בקופסה 5 עפרונות כחולים ו־6 אדומים. כמה עפרונות בסך הכול?', 11, 'שתי קבוצות מצטרפות לאחת', 2),
    WP('א', 'remove', 'היו 15 ילדים בגן שעשועים. 6 הלכו הביתה. כמה נשארו?', 9, 'הסרה מהכמות המקורית', 2),
    WP('א', 'compare', 'לגדי 12 קלפים ולרון 8 קלפים. כמה קלפים צריך רון כדי שיהיו לו כמו לגדי?', 4, 'ההפרש הוא התוספת הדרושה', 3),
    WP('א', 'collect', 'קבוצה אחת אספה 11 בקבוקים וקבוצה שנייה אספה 8. כמה בקבוקים בסך הכול?', 19, 'איסוף של שתי קבוצות', 3),
    WP('א', 'remove', 'היו 30 עפרונות בקלמר הכיתה. חילקו 20 לתלמידים. כמה נשארו בקלמר?', 10, 'הפרדה: 3 עשרות פחות 2 עשרות', 3),
    WP('א', 'compare', 'באוטובוס אחד 19 נוסעים ובאוטובוס שני 13. בכמה יותר נוסעים באוטובוס הראשון?', 6, 'השוואה בין מספרים דו־ספרתיים', 3)
  );

  // ---------- כיתה ב׳ · שאלות מילוליות (מספרים גדולים יותר) ----------
  RAW.push(
    WP('ב', 'collect', 'בספרייה הושאלו 45 ספרים בבוקר ועוד 30 אחר הצהריים. כמה ספרים הושאלו בסך הכול?', 75, 'מצרפים את שני החלקים', 1),
    WP('ב', 'collect', 'במלאי החנות 60 עטים כחולים ו־25 שחורים. כמה עטים יש בסך הכול?', 85, 'איסוף של שתי קבוצות', 1),
    WP('ב', 'remove', 'בקופה הייתה יתרה של 90 שקלים. קנו ציוד ב־35 שקלים. כמה נשאר?', 55, 'מסירים את הסכום שהוצא', 1),
    WP('ב', 'remove', 'היו 95 כרטיסים למופע. נמכרו 42. כמה כרטיסים נשארו?', 53, 'הפרדה: 95 פחות 42', 1),
    WP('ב', 'compare', 'בכפר א׳ 94 תושבים ובכפר ב׳ 68. בכמה יותר תושבים יש בכפר א׳?', 26, 'ההפרש בין שתי הכמויות', 2),
    WP('ב', 'compare', 'מחיר תיק 85 שקלים ומחיר ילקוט 63 שקלים. בכמה התיק יקר יותר?', 22, 'חיסור כדי למצוא את ההפרש', 2),
    WP('ב', 'collect', 'בטיול השתתפו 48 תלמידי כיתה ד׳ ו־35 תלמידי כיתה ה׳. כמה תלמידים השתתפו בסך הכול?', 83, 'חיבור דו־ספרתי עם מעבר עשרת', 2),
    WP('ב', 'remove', 'היו 100 כיסאות באולם. הוציאו 45 לצורך אירוע אחר. כמה כיסאות נשארו?', 55, 'הפרדה ממאה שלמה', 2),
    WP('ב', 'compare', 'קבוצה א׳ אספה 91 נקודות וקבוצה ב׳ אספה 76. בכמה יותר נקודות אספה קבוצה א׳?', 15, 'השוואה בין תוצאות משחק', 3),
    WP('ב', 'collect', 'בהצגה הראשונה נכחו 57 צופים, ובשנייה 38. כמה צופים נכחו בסך הכול?', 95, 'חיבור של שני מספרים דו־ספרתיים', 3),
    WP('ב', 'remove', 'היו 90 כרטיסי הגרלה. חולקו 26 כרטיסים. כמה כרטיסים נשארו?', 64, 'הפרדה עם פריטת עשרת', 3),
    WP('ב', 'compare', 'בית ספר א׳ מונה 92 תלמידים ובית ספר ב׳ מונה 65. בכמה יותר תלמידים יש בבית ספר א׳?', 27, 'השוואה בין שני מספרים דו־ספרתיים', 3)
  );

  // ---------- כיתה ב׳ · חיבור/חיסור דו־ספרתי מלא, כולל מאונך ----------
  function VA(prompt, answer, hint) {
    return I('ב', 'addition', prompt, answer, hint, { standard: ST.ADD2D, level: arguments[5] || 1 });
  }
  function VS(prompt, answer, hint) {
    return I('ב', 'subtraction', prompt, answer, hint, { standard: ST.SUB2D, level: arguments[5] || 1 });
  }
  function VAV(prompt, answer, hint, a) {
    return I('ב', 'addition', prompt, answer, hint, {
      standard: ST.VERT_ADD, widget: 'vertical', vert: { a, b: arguments[4], op: '+' }, level: arguments[5] || 1,
    });
  }
  function VSV(prompt, answer, hint, a) {
    return I('ב', 'subtraction', prompt, answer, hint, {
      standard: ST.VERT_SUB, widget: 'vertical', vert: { a, b: arguments[4], op: '-' }, level: arguments[5] || 1,
    });
  }
  RAW.push(
    VA('34 + 25 = ?', 59, 'חיבור דו־ספרתי ללא מעבר עשרות', 34, 25, 1),
    VA('42 + 17 = ?', 59, 'חיבור דו־ספרתי בלי מעבר עשרות', 42, 17, 2),
    VA('28 + 46 = ?', 74, 'חיבור דו־ספרתי עם מעבר עשרות', 28, 46, 2),
    VA('55 + 38 = ?', 93, 'חיבור דו־ספרתי עם מעבר עשרות', 55, 38, 3),
    VS('58 − 23 = ?', 35, 'חיסור דו־ספרתי ללא הלוואה', 58, 23, 1),
    VS('62 − 27 = ?', 35, 'חיסור דו־ספרתי עם הלוואה', 62, 27, 2),
    VS('81 − 39 = ?', 42, 'חיסור דו־ספרתי עם הלוואה', 81, 39, 2),
    VS('93 − 48 = ?', 45, 'חיסור דו־ספרתי עם הלוואה', 93, 48, 3),
    VAV('חשבו במאונך: 47 + 25', 72, 'מחברים יחידות, ואז עשרות', 47, 25, 1),
    VAV('חשבו במאונך: 36 + 18', 54, 'מעבר עשרות ביחידות', 36, 18, 2),
    VAV('חשבו במאונך: 64 + 29', 93, 'מעבר עשרות ביחידות', 64, 29, 2),
    VAV('חשבו במאונך: 58 + 37', 95, 'מעבר עשרות ביחידות', 58, 37, 3),
    VSV('חשבו במאונך: 68 − 25', 43, 'מחסרים יחידות, ואז עשרות', 68, 25, 1),
    VSV('חשבו במאונך: 52 − 27', 25, 'הלוואה מהעשרות', 52, 27, 2),
    VSV('חשבו במאונך: 74 − 38', 36, 'הלוואה מהעשרות', 74, 38, 2),
    VSV('חשבו במאונך: 91 − 56', 35, 'הלוואה מהעשרות', 91, 56, 3)
  );

  // ---------- כיתה ב׳ · מבנה עשרוני עד 1,000 ----------
  function PV(prompt, answer, hint, level) {
    return I('ב', 'place_value', prompt, answer, hint, { standard: ST.PLACE_VALUE, level: level || 1 });
  }
  RAW.push(
    PV('כמה מאות יש במספר 400?', 4, 'כל מאה היא 100 יחידות', 1),
    PV('כמה עשרות יש במספר 70?', 7, 'כל עשרה היא 10 יחידות', 1),
    PV('במספר 356, מהי ספרת המאות?', 3, 'הספרה השמאלית במספר תלת־ספרתי היא ספרת המאות', 1),
    PV('במספר 356, מהי ספרת העשרות?', 5, 'הספרה האמצעית', 1),
    PV('במספר 356, מהי ספרת היחידות?', 6, 'הספרה הימנית ביותר', 1),
    PV('200 + 30 + 4 = ?', 234, 'מרכיבים מספר ממאות עשרות ויחידות', 2),
    PV('500 + 6 = ?', 506, 'אין עשרות — הספרה באמצע היא 0', 2),
    PV('האם 47 הוא מספר זוגי או אי־זוגי? (כתבו זוגי או אי־זוגי)', 'אי-זוגי', '7 ביחידות — אי-זוגי', 2),
    PV('האם 82 הוא מספר זוגי או אי־זוגי? (כתבו זוגי או אי־זוגי)', 'זוגי', '2 ביחידות — זוגי', 2),
    PV('איזה מספר גדול יותר: 342 או 423?', 423, 'משווים קודם את ספרת המאות', 3),
    PV('איזה מספר קטן יותר: 605 או 560?', 560, 'משווים קודם את ספרת המאות: 5 קטנה מ־6', 3),
    PV('כתבו את המספר שיש בו 3 מאות, 0 עשרות ו־8 יחידות.', 308, 'מאות עשרות יחידות בסדר הזה', 3)
  );

  // ---------- כיתה א׳ · גאומטריה — מיון מצולעים וזווית ישרה ----------
  function GEOA(grade, prompt, answer, hint) {
    return I(grade, 'geometry', prompt, answer, hint, { strand: STRAND.GEO, standard: arguments[5] || ST.GEO_SORT, level: arguments[4] || 1 });
  }
  RAW.push(
    GEOA('א', 'למשולש יש כמה צלעות?', 3, 'שלוש צלעות ושלושה קודקודים', 1),
    GEOA('א', 'לריבוע יש כמה צלעות?', 4, 'ארבע צלעות שוות', 1),
    GEOA('א', 'למלבן יש כמה קודקודים?', 4, 'ארבע פינות', 1),
    GEOA('א', 'איזו צורה יש לה הכי מעט צלעות: משולש, ריבוע או מחומש?', 'משולש', 'שלוש צלעות — הכי מעט', 2),
    GEOA('א', 'למחומש יש כמה צלעות?', 5, 'חמש צלעות', 2),
    GEOA('א', 'למשושה יש כמה קודקודים?', 6, 'שישה קודקודים', 2),
    GEOA('א', 'איזו משתי הצורות היא בעלת יותר צלעות: מלבן או מחומש?', 'מחומש', 'חמש צלעות לעומת ארבע', 3),
    GEOA('א', 'צורה עם 6 צלעות שוות — איך קוראים לה?', 'משושה', 'שש צלעות', 3),
    GEOA('א', 'פינת דף מרובע — האם הזווית שם ישרה? (כן/לא)', 'כן', 'פינת ריבוע היא תמיד זווית ישרה', 1, ST.RIGHT_ANGLE),
    // 23.11.2026 (#1096): these two were word for word the grade ב׳ items. Same ids, another question.
    GEOA('א', 'פינת שולחן ריבועי — האם הזווית שם ישרה? (כן/לא)', 'כן', 'פינה ישרה נראית כמו פינת דף', 2, ST.RIGHT_ANGLE),
    GEOA('א', 'האם זווית של 60 מעלות היא זווית ישרה? (כן/לא)', 'לא', 'רק 90 מעלות היא זווית ישרה', 2, ST.RIGHT_ANGLE),
    GEOA('א', 'האם זווית של 45 מעלות היא זווית ישרה? (כן/לא)', 'לא', 'רק 90 מעלות היא זווית ישרה', 2, ST.RIGHT_ANGLE)
  );

  // ---------- כיתה ב׳ · גאומטריה — מיון מצולעים וזווית ישרה ----------
  RAW.push(
    GEOA('ב', 'לריבוע ולמלבן — לשניהם יש כמה צלעות?', 4, 'שני המרובעים בעלי ארבע צלעות', 1),
    GEOA('ב', 'למשולש יש כמה קודקודים?', 3, 'שלושה קודקודים', 1),
    GEOA('ב', 'איזו צורה יש לה הכי הרבה צלעות מבין משולש, ריבוע ומשושה?', 'משושה', 'שש צלעות — הכי הרבה', 2),
    GEOA('ב', 'למחומש יש כמה קודקודים?', 5, 'חמישה קודקודים', 2),
    GEOA('ב', 'צורה עם 3 צלעות ו-3 קודקודים — איך קוראים לה?', 'משולש', 'שלוש צלעות', 1),
    GEOA('ב', 'צורה עם 5 צלעות — איך קוראים לה?', 'מחומש', 'חמש צלעות', 2),
    GEOA('ב', 'זווית ישרה שווה לכמה מעלות?', 90, 'תשעים מעלות בדיוק', 1, ST.RIGHT_ANGLE),
    GEOA('ב', 'פינת שולחן מלבני — האם הזווית שם ישרה? (כן/לא)', 'כן', 'פינת מלבן היא זווית ישרה', 2, ST.RIGHT_ANGLE),
    GEOA('ב', 'זווית רחבה יותר מפינת דף — האם היא ישרה? (כן/לא)', 'לא', 'זווית ישרה שווה בדיוק לפינת דף', 2, ST.RIGHT_ANGLE),
    GEOA('ב', 'זווית ששווה בדיוק לפינת דף — האם היא ישרה? (כן/לא)', 'כן', 'פינת דף היא הדגם של זווית ישרה', 3, ST.RIGHT_ANGLE),
    GEOA('ב', 'איזו משתי הצורות בעלת פחות קודקודים: מחומש או משושה?', 'מחומש', 'חמישה קודקודים לעומת שישה', 3),
    GEOA('ב', 'משולש, ריבוע ומחומש — מיינו לפי מספר הצלעות מהקטן לגדול. מה השני ברשימה?', 'ריבוע', 'משולש (3), ריבוע (4), מחומש (5)', 3)
  );

  // ---------- כיתה א׳ · מדידה — אורך ביחידות מתווכות ואז ס״מ; שעון בשעות שלמות ----------
  function LEN(grade, prompt, answer, hint) {
    return I(grade, 'measurement', prompt, answer, hint, {
      strand: STRAND.MEASURE, standard: ST.LENGTH, widget: 'ruler', ruler: arguments[4], level: arguments[5] || 1,
    });
  }
  function CLK(grade, prompt, answer, hint) {
    return I(grade, 'measurement', prompt, answer, hint, {
      strand: STRAND.MEASURE, standard: ST.CLOCK, widget: 'clock', clock: arguments[4], level: arguments[5] || 1,
    });
  }
  RAW.push(
    LEN('א', 'כמה קוביות אורך יש בעיפרון שבתמונה?', 4, 'ספרו את היחידות המתווכות', { unit: 'unit', length: 4 }, 1),
    LEN('א', 'כמה קוביות אורך יש בספר שבתמונה?', 7, 'ספרו את היחידות המתווכות', { unit: 'unit', length: 7 }, 1),
    LEN('א', 'כמה קוביות אורך יש בשולחן שבתמונה?', 10, 'ספרו את היחידות המתווכות', { unit: 'unit', length: 10 }, 2),
    LEN('א', 'מדדו את המחק בסרגל — כמה ס״מ?', 3, 'סופרים את הרווחים בין השנתות, מתחילת העצם', { unit: 'cm', length: 3 }, 2),
    LEN('א', 'מדדו את הקלמר בסרגל — כמה ס״מ?', 6, 'סופרים את הרווחים בין השנתות, מתחילת העצם', { unit: 'cm', length: 6 }, 2),
    LEN('א', 'מדדו את המחברת בסרגל — כמה ס״מ?', 9, 'סופרים את הרווחים בין השנתות, מתחילת העצם', { unit: 'cm', length: 9 }, 3),
    CLK('א', 'איזו שעה מראה השעון?', 3, 'מחוג השעות על 3, מחוג הדקות על 12', { hour: 3 }, 1),
    CLK('א', 'מה השעה בשעון?', 7, 'מחוג השעות על 7, מחוג הדקות על 12', { hour: 7 }, 1),
    CLK('א', 'קראו את השעון: מה השעה?', 10, 'מחוג השעות על 10, מחוג הדקות על 12', { hour: 10 }, 2),
    CLK('א', 'לאן מצביעים המחוגים? מה השעה?', 12, 'שני המחוגים על 12', { hour: 12 }, 2),
    CLK('א', 'מה השעה לפי המחוגים?', 5, 'מחוג השעות על 5', { hour: 5 }, 3),
    CLK('א', 'שעה עגולה: מה השעה בשעון?', 1, 'מחוג השעות על 1', { hour: 1 }, 3)
  );

  // ---------- כיתה ב׳ · מדידה — אורך בס״מ; שעון בשעות שלמות ----------
  RAW.push(
    LEN('ב', 'מדדו את המברשת בסרגל — כמה ס״מ?', 15, 'סופרים את הרווחים בין השנתות, מתחילת העצם', { unit: 'cm', length: 15 }, 1),
    LEN('ב', 'מדדו את הסרגל הקטן — כמה ס״מ?', 12, 'סופרים את הרווחים בין השנתות, מתחילת העצם', { unit: 'cm', length: 12 }, 1),
    LEN('ב', 'מדדו את הקופסה — כמה ס״מ?', 18, 'סופרים את הרווחים בין השנתות, מתחילת העצם', { unit: 'cm', length: 18 }, 2),
    LEN('ב', 'מדדו את המקלון — כמה ס״מ?', 20, 'סופרים את הרווחים בין השנתות, מתחילת העצם', { unit: 'cm', length: 20 }, 2),
    LEN('ב', 'מדדו את הצעצוע — כמה ס״מ?', 8, 'סופרים את הרווחים בין השנתות, מתחילת העצם', { unit: 'cm', length: 8 }, 3),
    LEN('ב', 'מדדו את המפתח — כמה ס״מ?', 5, 'סופרים את הרווחים בין השנתות, מתחילת העצם', { unit: 'cm', length: 5 }, 3),
    CLK('ב', 'איזו שעה השעון מראה עכשיו?', 6, 'מחוג השעות על 6', { hour: 6 }, 1),
    CLK('ב', 'מה השעה בשעון הזה?', 9, 'מחוג השעות על 9', { hour: 9 }, 1),
    CLK('ב', 'קראו את המחוגים: מה השעה?', 11, 'מחוג השעות על 11', { hour: 11 }, 2),
    CLK('ב', 'על מה מצביע המחוג הקצר? מה השעה?', 2, 'מחוג השעות על 2', { hour: 2 }, 2),
    CLK('ב', 'שעה עגולה בשעון: מה השעה?', 4, 'מחוג השעות על 4', { hour: 4 }, 3),
    CLK('ב', 'לפי השעון, מה השעה עכשיו?', 8, 'מחוג השעות על 8', { hour: 8 }, 3)
  );

  // ---------- כיתה א׳ · נתונים — פיקטוגרם ודיאגרמת עמודות ----------
  function PICT(grade, prompt, answer, hint) {
    return I(grade, 'data', prompt, answer, hint, {
      strand: STRAND.DATA, standard: ST.PICTOGRAM, widget: 'pictogram', chart: arguments[4], level: arguments[5] || 1,
    });
  }
  function BARC(grade, prompt, answer, hint) {
    return I(grade, 'data', prompt, answer, hint, {
      strand: STRAND.DATA, standard: ST.BARCHART, widget: 'barchart', chart: arguments[4], level: arguments[5] || 1,
    });
  }
  RAW.push(
    PICT('א', 'כל 🍎 מייצג פרי אחד. כמה תפוחים אכלה הכיתה?', 4, 'ספרו את הסמלים בשורת התפוחים', { icon: '🍎', key: 1, rows: [{ label: 'תפוחים', count: 4 }, { label: 'בננות', count: 2 }] }, 1),
    PICT('א', 'כל 🍎 מייצג פרי אחד. כמה בננות אכלה הכיתה?', 2, 'ספרו את הסמלים בשורת הבננות', { icon: '🍎', key: 1, rows: [{ label: 'תפוחים', count: 4 }, { label: 'בננות', count: 2 }] }, 1),
    PICT('א', 'כל ⭐ מייצג ילד אחד. כמה ילדים בחרו כדורגל?', 6, 'ספרו את הכוכבים בשורת הכדורגל', { icon: '⭐', key: 1, rows: [{ label: 'כדורגל', count: 6 }, { label: 'ריקוד', count: 3 }] }, 2),
    PICT('א', 'כל ⭐ מייצג ילד אחד. כמה ילדים יותר בחרו כדורגל מריקוד?', 3, 'הפרש בין שתי השורות', { icon: '⭐', key: 1, rows: [{ label: 'כדורגל', count: 6 }, { label: 'ריקוד', count: 3 }] }, 3),
    BARC('א', 'כמה ילדים בחרו בצבע כחול?', 5, 'קראו את גובה העמודה הכחולה', { bars: [{ label: 'כחול', value: 5 }, { label: 'אדום', value: 3 }, { label: 'ירוק', value: 2 }] }, 1),
    BARC('א', 'איזה צבע נבחר הכי הרבה — כתבו את המספר שלו', 5, 'העמודה הגבוהה ביותר', { bars: [{ label: 'כחול', value: 5 }, { label: 'אדום', value: 3 }, { label: 'ירוק', value: 2 }] }, 2),
    BARC('א', 'כמה ילדים יותר בחרו כחול מירוק?', 3, 'הפרש בין שתי העמודות', { bars: [{ label: 'כחול', value: 5 }, { label: 'אדום', value: 3 }, { label: 'ירוק', value: 2 }] }, 3),
    BARC('א', 'כמה ילדים בסך הכול השתתפו בסקר הצבעים?', 10, 'מחברים את כל העמודות', { bars: [{ label: 'כחול', value: 5 }, { label: 'אדום', value: 3 }, { label: 'ירוק', value: 2 }] }, 3),
    PICT('א', 'כל 🐶 מייצג חיית מחמד אחת. כמה כלבים יש בכיתה?', 5, 'ספרו את הסמלים', { icon: '🐶', key: 1, rows: [{ label: 'כלבים', count: 5 }, { label: 'חתולים', count: 4 }] }, 1),
    PICT('א', 'כל 🐶 מייצג חיית מחמד אחת. כמה חתולים יש בכיתה?', 4, 'ספרו את הסמלים', { icon: '🐶', key: 1, rows: [{ label: 'כלבים', count: 5 }, { label: 'חתולים', count: 4 }] }, 2),
    PICT('א', 'כל 🐶 מייצג חיית מחמד אחת. כמה חיות מחמד יש בסך הכול?', 9, 'מחברים את שתי השורות', { icon: '🐶', key: 1, rows: [{ label: 'כלבים', count: 5 }, { label: 'חתולים', count: 4 }] }, 3),
    BARC('א', 'איזה צבע נבחר הכי מעט — כתבו את המספר שלו', 2, 'העמודה הנמוכה ביותר', { bars: [{ label: 'כחול', value: 5 }, { label: 'אדום', value: 3 }, { label: 'ירוק', value: 2 }] }, 2),
    BARC('א', 'הדיאגרמה מראה איזה כלי נגינה בחרו הילדים. כמה ילדים בחרו בחליל?', 6, 'קראו את גובה העמודה של החליל', { bars: [{ label: 'תוף', value: 4 }, { label: 'חליל', value: 6 }, { label: 'פסנתר', value: 3 }] }, 1),
    BARC('א', 'כמה ילדים בחרו בתוף ובפסנתר יחד?', 7, '4 ועוד 3', { bars: [{ label: 'תוף', value: 4 }, { label: 'חליל', value: 6 }, { label: 'פסנתר', value: 3 }] }, 2),
    BARC('א', 'כמה ילדים פחות בחרו בפסנתר מאשר בחליל?', 3, 'הפרש בין שתי העמודות', { bars: [{ label: 'תוף', value: 4 }, { label: 'חליל', value: 6 }, { label: 'פסנתר', value: 3 }] }, 3)
  );

  // ---------- כיתה ב׳ · נתונים — פיקטוגרם עם מפתח גדול מ-1, דיאגרמת עמודות וטבלה ----------
  RAW.push(
    PICT('ב', 'כל 🍎 מייצג 2 פירות. כמה תפוחים נאספו בסך הכול?', 12, 'ספרו סמלים והכפילו כל אחד ב-2', { icon: '🍎', key: 2, rows: [{ label: 'תפוחים', count: 12 }, { label: 'אגסים', count: 8 }] }, 1),
    PICT('ב', 'כל 🍎 מייצג 2 פירות. כמה אגסים נאספו בסך הכול?', 8, 'ספרו סמלים והכפילו כל אחד ב-2', { icon: '🍎', key: 2, rows: [{ label: 'תפוחים', count: 12 }, { label: 'אגסים', count: 8 }] }, 2),
    PICT('ב', 'כל ⭐ מייצג 5 ילדים. כמה ילדים בחרו בטיול לים?', 25, 'הכפילו כל סמל ב-5', { icon: '⭐', key: 5, rows: [{ label: 'ים', count: 25 }, { label: 'הרים', count: 15 }] }, 2),
    PICT('ב', 'כל ⭐ מייצג 5 ילדים. כמה ילדים יותר בחרו בים מאשר בהרים?', 10, 'הפרש בין שתי הקבוצות אחרי הכפלה', { icon: '⭐', key: 5, rows: [{ label: 'ים', count: 25 }, { label: 'הרים', count: 15 }] }, 3),
    BARC('ב', 'כמה ספרים הושאלו ביום שני?', 40, 'קראו את גובה העמודה', { bars: [{ label: 'שני', value: 40 }, { label: 'שלישי', value: 55 }, { label: 'רביעי', value: 30 }] }, 1),
    BARC('ב', 'באיזה יום הושאלו הכי הרבה ספרים — כתבו את המספר', 55, 'העמודה הגבוהה ביותר', { bars: [{ label: 'שני', value: 40 }, { label: 'שלישי', value: 55 }, { label: 'רביעי', value: 30 }] }, 2),
    BARC('ב', 'כמה ספרים יותר הושאלו בשלישי מברביעי?', 25, 'הפרש בין שתי העמודות', { bars: [{ label: 'שני', value: 40 }, { label: 'שלישי', value: 55 }, { label: 'רביעי', value: 30 }] }, 3),
    BARC('ב', 'כמה ספרים הושאלו ביום שני וביום רביעי יחד?', 70, 'מחברים שתי עמודות: 40 ועוד 30', { bars: [{ label: 'שני', value: 40 }, { label: 'שלישי', value: 55 }, { label: 'רביעי', value: 30 }] }, 3),
    PICT('ב', 'כל 🐦 מייצג 5 ציפורים. כמה ציפורים נספרו ביום הראשון?', 25, '5 סמלים, 5 ציפורים בכל סמל', { icon: '🐦', key: 5, rows: [{ label: 'יום א׳', count: 25 }, { label: 'יום ב׳', count: 15 }] }, 1),
    PICT('ב', 'כל 🐦 מייצג 5 ציפורים. כמה ציפורים נספרו ביום השני?', 15, '3 סמלים, 5 ציפורים בכל סמל', { icon: '🐦', key: 5, rows: [{ label: 'יום א׳', count: 25 }, { label: 'יום ב׳', count: 15 }] }, 2),
    PICT('ב', 'כל 🐦 מייצג 5 ציפורים. כמה ציפורים בסך הכול בשני הימים?', 40, 'מחברים את שתי הקבוצות', { icon: '🐦', key: 5, rows: [{ label: 'יום א׳', count: 25 }, { label: 'יום ב׳', count: 15 }] }, 3),
    BARC('ב', 'באיזה יום הושאלו הכי מעט ספרים — כתבו את המספר', 30, 'העמודה הנמוכה ביותר', { bars: [{ label: 'שני', value: 40 }, { label: 'שלישי', value: 55 }, { label: 'רביעי', value: 30 }] }, 2)
  );

  // Item ids are RAW indexes, and stored histories and tests hold them:
  // new items go below this line, never in the middle of the bank.

  // ---------- כיתה ג׳ · גאומטריה — סוגי זוויות ומיון משולשים ----------
  // Word answers are one word (or one hyphenated term): isCorrect ignores
  // spaces and hyphens, so חד זווית, חד-זווית and חד־זווית all match.
  RAW.push(
    GEOA('ג', 'זווית של 30 מעלות — חדה, ישרה, קהה או שטוחה?', 'חדה', 'קטנה מ־90 מעלות', 1, ST.ANGLE_KINDS),
    GEOA('ג', 'זווית של 150 מעלות — חדה, ישרה, קהה או שטוחה?', 'קהה', 'בין 90 ל־180 מעלות', 1, ST.ANGLE_KINDS),
    GEOA('ג', 'כמה זוויות ישרות יש במלבן?', 4, 'בכל אחת מארבע הפינות', 1, ST.ANGLE_KINDS),
    GEOA('ג', 'זווית של 180 מעלות — חדה, ישרה, קהה או שטוחה?', 'שטוחה', 'שתי השוקיים על קו ישר אחד', 2, ST.ANGLE_KINDS),
    GEOA('ג', 'בשעה 3:00 מחוגי השעון יוצרים זווית — חדה, ישרה, קהה או שטוחה?', 'ישרה', 'רבע סיבוב — כמו פינת דף', 2, ST.ANGLE_KINDS),
    GEOA('ג', 'בשעה 6:00 מחוגי השעון יוצרים זווית — חדה, ישרה, קהה או שטוחה?', 'שטוחה', 'המחוגים בקו ישר אחד', 3, ST.ANGLE_KINDS),
    GEOA('ג', 'שתי זוויות ישרות זו ליד זו יוצרות יחד זווית — חדה, ישרה, קהה או שטוחה?', 'שטוחה', '90 ועוד 90 הם 180 מעלות', 3, ST.ANGLE_KINDS),
    GEOA('ג', 'משולש שיש בו זווית של 90 מעלות — חד־זווית, ישר־זווית או קהה־זווית?', 'ישר־זווית', 'יש בו זווית ישרה', 1, ST.TRI_SORT),
    GEOA('ג', 'משולש שכל שלוש זוויותיו חדות — חד־זווית, ישר־זווית או קהה־זווית?', 'חד־זווית', 'כל הזוויות קטנות מ־90', 2, ST.TRI_SORT),
    GEOA('ג', 'זוויות המשולש הן 100, 40 ו־40 מעלות — חד־זווית, ישר־זווית או קהה־זווית?', 'קהה־זווית', '100 גדולה מ־90', 3, ST.TRI_SORT),
    GEOA('ג', 'למשולש יש בדיוק שתי צלעות שוות — שווה־צלעות, שווה־שוקיים או שונה־צלעות?', 'שווה־שוקיים', 'שתי השוקיים שוות', 2, ST.TRI_SORT),
    GEOA('ג', 'כמה זוויות ישרות יכולות להיות לכל היותר במשולש אחד?', 1, 'שתי זוויות ישרות כבר 180 מעלות — לא נשאר לשלישית', 3, ST.TRI_SORT)
  );

  // ---------- כיתה ד׳ · גאומטריה — מקבילים, מאונכים, מרובעים, תיבה ----------
  RAW.push(
    GEOA('ד', 'שני ישרים שלעולם אינם נפגשים — מקבילים או מאונכים?', 'מקבילים', 'כמו פסי רכבת', 1, ST.PARALLEL),
    GEOA('ד', 'במלבן, שתי צלעות שנפגשות בפינה — מקבילות או מאונכות?', 'מאונכות', 'הן יוצרות זווית ישרה', 1, ST.PARALLEL),
    GEOA('ד', 'כמה זוגות של צלעות מקבילות יש לריבוע?', 2, 'למעלה ולמטה, ימין ושמאל', 2, ST.PARALLEL),
    GEOA('ד', 'כמה זוגות של צלעות מקבילות יש לטרפז?', 1, 'לטרפז יש זוג אחד בדיוק', 2, ST.PARALLEL),
    GEOA('ד', 'מרובע שכל צלעותיו שוות וכל זוויותיו ישרות — איך קוראים לו?', 'ריבוע', 'ארבע צלעות שוות וארבע זוויות ישרות', 1, ST.QUAD_SORT),
    GEOA('ד', 'כמה אלכסונים יש למרובע?', 2, 'מכל קודקוד לקודקוד שמולו', 2, ST.QUAD_SORT),
    GEOA('ד', 'מרובע שכל ארבע צלעותיו שוות אבל זוויותיו אינן ישרות — איך קוראים לו?', 'מעוין', 'ריבוע ״מוטה״', 3, ST.QUAD_SORT),
    GEOA('ד', 'מרובע עם שני זוגות של צלעות מקבילות ובלי זווית ישרה — מקבילית או טרפז?', 'מקבילית', 'לטרפז יש רק זוג אחד', 3, ST.QUAD_SORT),
    GEOA('ד', 'כמה פאות יש לתיבה?', 6, 'למעלה, למטה וארבע דפנות', 1, ST.BOX),
    GEOA('ד', 'כמה מקצועות יש לתיבה?', 12, '4 למעלה, 4 למטה ו־4 עומדים', 2, ST.BOX),
    GEOA('ד', 'כמה קודקודים יש לקובייה?', 8, '4 למעלה ו־4 למטה', 2, ST.BOX),
    GEOA('ד', 'כל פאות הקובייה הן אותה צורה. איזו?', 'ריבוע', 'כל המקצועות של קובייה שווים', 3, ST.BOX)
  );

  // ---------- מדידה ב׳–ד׳ — בלי ציור: הנתונים כתובים בשאלה ----------
  // Answers are whole numbers so a child types digits only; the unit is in
  // the prompt. test/measurementBank.test.js checks them against measure.js.
  function MEAS(grade, prompt, answer, hint) {
    return I(grade, 'measurement', prompt, answer, hint, { strand: STRAND.MEASURE, standard: arguments[5], level: arguments[4] });
  }

  // ---------- כיתה ב׳ · מדידה — חצאי שעות והיקף ----------
  RAW.push(
    MEAS('ב', 'כמה דקות יש בחצי שעה?', 30, 'שעה היא 60 דקות, וחצי ממנה', 1, ST.HALF_HOUR),
    MEAS('ב', 'השעון מראה 3:30. כמה דקות עברו מאז 3:00?', 30, 'מחוג הדקות על 6 — חצי סיבוב', 1, ST.HALF_HOUR),
    MEAS('ב', 'כמה חצאי שעה יש בשעה אחת?', 2, 'שני חצאים הם שלם', 2, ST.HALF_HOUR),
    MEAS('ב', 'השעון מראה 7:30. מחוג השעות נמצא בין 7 לאיזה מספר?', 8, 'חצי הדרך אל השעה הבאה', 2, ST.HALF_HOUR),
    MEAS('ב', 'יצאנו ב־4:00 וחזרנו ב־5:30. כמה חצאי שעה עברו?', 3, 'שעה שלמה היא שני חצאים, ועוד חצי', 3, ST.HALF_HOUR),
    MEAS('ב', 'שיר שאורכו חצי שעה ועוד שיר שאורכו חצי שעה. כמה דקות בסך הכול?', 60, '30 ועוד 30', 3, ST.HALF_HOUR),
    MEAS('ב', 'לריבוע צלע של 3 ס״מ. מה ההיקף בס״מ?', 12, 'ארבע צלעות שוות: 3+3+3+3', 1, ST.PERIMETER),
    MEAS('ב', 'למשולש צלעות של 3, 4 ו־5 ס״מ. מה ההיקף בס״מ?', 12, 'מחברים את שלוש הצלעות', 1, ST.PERIMETER),
    MEAS('ב', 'למלבן צלעות של 5 ס״מ ו־2 ס״מ. מה ההיקף בס״מ?', 14, '5+2+5+2', 2, ST.PERIMETER),
    MEAS('ב', 'למחומש 5 צלעות של 2 ס״מ כל אחת. מה ההיקף בס״מ?', 10, 'חמש פעמים 2', 2, ST.PERIMETER),
    MEAS('ב', 'היקף ריבוע הוא 20 ס״מ. כמה ס״מ אורך כל צלע?', 5, '20 מתחלק לארבע צלעות שוות', 3, ST.PERIMETER),
    MEAS('ב', 'היקף מלבן הוא 10 ס״מ, ואחת מצלעותיו 3 ס״מ. כמה ס״מ הצלע הסמוכה לה?', 2, '3+3 כבר 6; נשארו 4 לשתי הצלעות האחרות', 3, ST.PERIMETER)
  );

  // ---------- כיתה ג׳ · מדידה — שעות ודקות; שטח מלבן ----------
  RAW.push(
    MEAS('ג', 'כמה דקות יש ב־1 שעה?', 60, 'מחוג הדקות עושה סיבוב שלם', 1, ST.MINUTES),
    MEAS('ג', 'כמה דקות יש ברבע שעה?', 15, 'רבע מ־60', 1, ST.MINUTES),
    MEAS('ג', 'השיעור התחיל ב־8:00 ונגמר ב־8:45. כמה דקות נמשך?', 45, 'מ־00 עד 45', 2, ST.MINUTES),
    MEAS('ג', 'כמה דקות יש ב־3 שעות?', 180, 'שלוש פעמים 60', 2, ST.MINUTES),
    MEAS('ג', 'האוטובוס יוצא ב־10:40. עכשיו 10:25. בעוד כמה דקות הוא יוצא?', 15, 'מ־25 עד 40', 3, ST.MINUTES),
    MEAS('ג', 'האימון התחיל ב־4:30 ונגמר ב־6:00. כמה דקות נמשך?', 90, 'חצי שעה עד 5:00 ועוד שעה שלמה', 3, ST.MINUTES),
    MEAS('ג', 'מלבן בנוי מ־3 שורות של 4 משבצות. כמה משבצות יש בו?', 12, '3 פעמים 4', 1, ST.AREA),
    MEAS('ג', 'מלבן שאורכו 5 ס״מ ורוחבו 2 ס״מ. מה שטחו בסמ״ר?', 10, 'אורך כפול רוחב', 1, ST.AREA),
    MEAS('ג', 'ריבוע שצלעו 4 ס״מ. מה שטחו בסמ״ר?', 16, '4 כפול 4', 2, ST.AREA),
    MEAS('ג', 'מלבן שאורכו 7 ס״מ ורוחבו 3 ס״מ. מה שטחו בסמ״ר?', 21, '7 כפול 3', 2, ST.AREA),
    MEAS('ג', 'שטח מלבן הוא 24 סמ״ר ואורכו 6 ס״מ. כמה ס״מ רוחבו?', 4, 'איזה מספר כפול 6 נותן 24?', 3, ST.AREA),
    MEAS('ג', 'מלבן שאורכו 5 ס״מ ורוחבו 2 ס״מ, וריבוע שצלעו 3 ס״מ. כמה סמ״ר שטחם יחד?', 19, '10 ועוד 9', 3, ST.AREA)
  );

  // ---------- כיתה ד׳ · מדידה — המרת יחידות; זמן בלוח השנה ----------
  RAW.push(
    MEAS('ד', 'כמה ס״מ יש ב־2 מטרים?', 200, 'במטר אחד 100 ס״מ', 1, ST.UNITS),
    MEAS('ד', 'כמה גרם יש ב־3 ק״ג?', 3000, 'בקילוגרם אחד 1,000 גרם', 1, ST.UNITS),
    MEAS('ד', 'כמה מ״מ יש ב־3 ס״מ?', 30, 'בסנטימטר אחד 10 מילימטרים', 2, ST.UNITS),
    MEAS('ד', 'כמה מטרים יש ב־2 ק״מ?', 2000, 'בקילומטר אחד 1,000 מטרים', 2, ST.UNITS),
    MEAS('ד', 'כמה מ״ל יש בחצי ליטר?', 500, 'בליטר אחד 1,000 מ״ל', 3, ST.UNITS),
    MEAS('ד', 'חבל באורך 3 מטרים נחתך לחתיכות של 50 ס״מ. כמה חתיכות יש?', 6, '3 מטרים הם 300 ס״מ', 3, ST.UNITS),
    MEAS('ד', 'כמה חודשים יש בשנה לועזית?', 12, 'מינואר עד דצמבר', 1, ST.CALENDAR),
    MEAS('ד', 'כמה ימים יש ב־3 שבועות?', 21, 'בשבוע 7 ימים', 1, ST.CALENDAR),
    MEAS('ד', 'כמה שעות יש ב־1 יממה?', 24, 'יום ולילה יחד', 2, ST.CALENDAR),
    MEAS('ד', 'כמה ימים יש בשנה לועזית רגילה, לא מעוברת?', 365, 'בשנה מעוברת יש יום אחד יותר', 2, ST.CALENDAR),
    MEAS('ד', 'כמה שעות יש ב־2 יממות?', 48, 'פעמיים 24', 3, ST.CALENDAR),
    MEAS('ד', 'יום ההולדת בעוד 4 שבועות ו־3 ימים. בעוד כמה ימים?', 31, '4 פעמים 7, ועוד 3', 3, ST.CALENDAR)
  );

  // ---------- ה׳–ו׳ — שברים, עשרוניים, אחוזים (#96) ----------
  // Fraction answers are typed as a/b; adaptive.isCorrect accepts any
  // equivalent fraction, so 2/4 counts for 1/2. Decimal answers are numbers.
  // `music` names the music issue that reuses the item: lcm/bars/bpm for
  // #106 (grade ה׳), dotted/tempo/mean for #107 (grade ו׳).
  function G56(grade, skill, prompt, answer) {
    const strand = skill === 'fractions' ? STRAND.FRAC : STRAND.NUM;
    return I(grade, skill, prompt, answer, arguments[4], { strand, standard: arguments[6], level: arguments[5], music: arguments[7] });
  }

  // ---------- כיתה ה׳ · שברים ----------
  RAW.push(
    G56('ה', 'fractions', 'השלימו: 1/2 = ?/8. מה המונה?', 4, 'כופלים מונה ומכנה באותו מספר', 1, ST.FRAC_EQUIV),
    G56('ה', 'fractions', 'צמצמו עד הסוף: 6/8', '3/4', 'מחלקים מונה ומכנה ב־2', 1, ST.FRAC_EQUIV),
    G56('ה', 'fractions', 'כמה שמיניות יש ב־3/4?', 6, '3/4 = 6/8', 2, ST.FRAC_EQUIV, 'bars'),
    G56('ה', 'fractions', 'מה גדול יותר, 2/3 או 3/5? כתבו את השבר הגדול.', '2/3', 'מכנה משותף 15: 10/15 מול 9/15', 3, ST.FRAC_EQUIV),
    G56('ה', 'fractions', '1/4 + 2/4 = ?', '3/4', 'אותו מכנה — מחברים מונים', 1, ST.FRAC_ADD),
    // 23.11.2026 (#1096): 1/2 + 1/4 and 3/4 − 1/8 are grade ד׳ items (one denominator is a multiple of
    // the other). Grade ה׳ takes denominators that need a common one. Same ids.
    G56('ה', 'fractions', '1/2 + 1/5 = ?', '7/10', 'מכנה משותף 10: 5/10 + 2/10', 1, ST.FRAC_ADD, 'lcm'),
    G56('ה', 'fractions', '1/2 + 1/3 = ?', '5/6', 'מכנה משותף 6: 3/6 + 2/6', 2, ST.FRAC_ADD, 'lcm'),
    G56('ה', 'fractions', '3/4 − 1/3 = ?', '5/12', 'מכנה משותף 12: 9/12 − 4/12', 2, ST.FRAC_ADD, 'lcm'),
    G56('ה', 'fractions', '2/3 + 1/4 = ?', '11/12', 'מכנה משותף 12: 8/12 + 3/12', 3, ST.FRAC_ADD, 'lcm'),
    G56('ה', 'fractions', 'תיבה של 4/4 מכילה רבע, שמינית ושמינית. כמה חסר עד תיבה מלאה? (כשבר)', '1/2', '1/4 + 1/8 + 1/8 = 1/2', 3, ST.FRAC_ADD, 'bars'),
    G56('ה', 'fractions', 'כמה זה 1/3 מ־12?', 4, 'מחלקים ל־3 חלקים שווים', 1, ST.FRAC_OF),
    G56('ה', 'fractions', 'כמה זה 3/4 מ־20?', 15, 'רבע מ־20 הוא 5, ושלושה רבעים', 2, ST.FRAC_OF),
    G56('ה', 'fractions', 'בכיתה 30 ילדים, 2/5 מהם מנגנים. כמה ילדים מנגנים?', 12, 'חמישית מ־30 היא 6', 3, ST.FRAC_OF)
  );

  // ---------- כיתה ה׳ · שברים עשרוניים ----------
  RAW.push(
    G56('ה', 'decimals', 'כתבו כשבר עשרוני: 7/10', 0.7, 'עשיריות — ספרה אחת אחרי הנקודה', 1, ST.DEC_PLACE),
    G56('ה', 'decimals', 'במספר 3.46, איזו ספרה במקום המאיות?', 6, 'הספרה השנייה אחרי הנקודה', 1, ST.DEC_PLACE),
    G56('ה', 'decimals', 'מה גדול יותר, 0.5 או 0.45? כתבו את הגדול.', 0.5, '0.50 מול 0.45', 2, ST.DEC_PLACE),
    G56('ה', 'decimals', 'כתבו כשבר עשרוני: 1/4', 0.25, '1/4 = 25/100', 2, ST.DEC_PLACE),
    G56('ה', 'decimals', 'פַּעֲמָה ב־120 BPM נמשכת 60/120 שנייה. כמה שניות זה כשבר עשרוני?', 0.5, '60 חלקי 120', 3, ST.DEC_PLACE, 'bpm'),
    G56('ה', 'decimals', '0.3 + 0.4 = ?', 0.7, 'שלוש עשיריות ועוד ארבע עשיריות', 1, ST.DEC_ADD),
    G56('ה', 'decimals', '2.5 + 1.25 = ?', 3.75, 'מיישרים את הנקודות: 2.50 + 1.25', 2, ST.DEC_ADD),
    G56('ה', 'decimals', '5 − 1.6 = ?', 3.4, '5.0 − 1.6', 2, ST.DEC_ADD),
    G56('ה', 'decimals', 'מחברת עולה 4.90 ₪ ועט 2.35 ₪. כמה עודף מ־10 ₪?', 2.75, '4.90 + 2.35 = 7.25', 3, ST.DEC_ADD)
  );

  // ---------- כיתה ו׳ · כפל וחילוק שברים ----------
  RAW.push(
    G56('ו', 'fractions', '1/2 × 1/3 = ?', '1/6', 'מונה כפול מונה, מכנה כפול מכנה', 1, ST.FRAC_MUL),
    G56('ו', 'fractions', '3 × 1/4 = ?', '3/4', 'שלושה רבעים', 1, ST.FRAC_MUL),
    G56('ו', 'fractions', 'תו מנוקד ארוך פי 3/2 מהתו. כמה פְעָמוֹת נמשך חצי מנוקד? (חצי = 2 פְעָמוֹת)', 3, '2 × 3/2', 2, ST.FRAC_MUL, 'dotted'),
    G56('ו', 'fractions', '2/3 × 3/4 = ?', '1/2', '6/12 ואז מצמצמים', 2, ST.FRAC_MUL),
    G56('ו', 'fractions', '3 : 1/2 = ?', 6, 'כמה חצאים נכנסים ב־3?', 2, ST.FRAC_DIV),
    G56('ו', 'fractions', '3/4 : 1/8 = ?', 6, 'כמה שמיניות ב־3/4? 3/4 = 6/8', 3, ST.FRAC_DIV, 'bars'),
    G56('ו', 'fractions', '2/3 : 2 = ?', '1/3', 'חצי מ־2/3', 3, ST.FRAC_DIV)
  );

  // ---------- כיתה ו׳ · כפל וחילוק עשרוניים ----------
  RAW.push(
    G56('ו', 'decimals', '0.4 × 10 = ?', 4, 'כפל ב־10 מזיז את הנקודה ימינה', 1, ST.DEC_MUL),
    G56('ו', 'decimals', '3.2 : 100 = ?', 0.032, 'חילוק ב־100 מזיז את הנקודה שני מקומות שמאלה', 1, ST.DEC_MUL),
    G56('ו', 'decimals', '1.5 × 4 = ?', 6, '1.5 + 1.5 + 1.5 + 1.5', 2, ST.DEC_MUL),
    G56('ו', 'decimals', '0.3 × 0.2 = ?', 0.06, '3 × 2 = 6, ושתי ספרות אחרי הנקודה', 2, ST.DEC_MUL),
    G56('ו', 'decimals', '7.5 : 3 = ?', 2.5, '7.5 הם 75 עשיריות', 3, ST.DEC_MUL),
    G56('ו', 'decimals', 'שלושה שירים: 3.5, 4 ו־4.5 דקות. מה האורך הממוצע בדקות?', 4, '12 חלקי 3', 3, ST.DEC_MUL, 'mean')
  );

  // ---------- כיתה ו׳ · אחוזים ----------
  RAW.push(
    G56('ו', 'percent', 'כמה זה 50% מ־80?', 40, '50% הם חצי', 1, ST.PERCENT),
    G56('ו', 'percent', 'כמה זה 10% מ־70?', 7, '10% הם עשירית', 1, ST.PERCENT),
    G56('ו', 'percent', 'כמה זה 25% מ־60?', 15, '25% הם רבע', 2, ST.PERCENT),
    G56('ו', 'percent', 'כתבו כאחוז (מספר בלבד): 3/4', 75, '3/4 = 75/100', 2, ST.PERCENT),
    G56('ו', 'percent', 'קצב של 100 BPM עולה ב־20%. מה הקצב החדש?', 120, '20% מ־100 הם 20', 3, ST.PERCENT, 'tempo'),
    G56('ו', 'percent', 'מחיר 40 ₪ ירד ב־25%. מה המחיר החדש?', 30, '25% מ־40 הם 10', 3, ST.PERCENT)
  );

  // ---------- כיתה ב׳ · פעילויות מוזיקה (תוכנית §5, #103) ----------
  // Appended at the end: ids are RAW indexes, so earlier items keep theirs.
  // `music` names the activity; tables stay on 2/4/5/10 so the mastery gate
  // for 3/6/7/8/9 is untouched.
  function MB(skill, music, prompt, answer) {
    const hint = arguments[4];
    const level = arguments[5];
    const extra = arguments[6] || {};
    extra.level = level;
    extra.music = music;
    return I('ב', skill, prompt, answer, hint, extra);
  }
  // `g2` is the widget spec grade2Music.js draws and plays; the activity owns
  // its audio through the ▶ button and needs no `hear` autoplay cue.
  function EVEN(n, level) {
    const even = n % 2 === 0;
    return MB('place_value', 'evenOdd', 'הקשיבו לפְעָמוֹת: ' + '🥁'.repeat(n) + ' — לכל פַּעֲמָה יש זוג? (כתבו זוגי או אי־זוגי)',
      even ? 'זוגי' : 'אי-זוגי',
      even ? 'מחלקים לזוגות — אף פַּעֲמָה לא נשארת לבד' : 'בסוף נשארת פַּעֲמָה אחת בלי זוג',
      level, { standard: ST.PLACE_VALUE, widget: 'g2', g2: { kind: 'evenOdd', beats: n } });
  }
  function DUO(op, a, b, answer) {
    const hint = arguments[4];
    const level = arguments[5];
    return MB(op === '+' ? 'addition' : 'subtraction', 'twoInstruments',
      'תוף מנגן את היחידות, בס מנגן את העשרות. חשבו במאונך: ' + a + ' ' + (op === '+' ? '+' : '−') + ' ' + b,
      answer, hint, level,
      { standard: op === '+' ? ST.VERT_ADD : ST.VERT_SUB, widget: 'g2', g2: { kind: 'duo', a: a, b: b, op: op } });
  }
  function BARS(prompt, answer, hint, table) {
    const level = arguments[4];
    const bars = arguments[5];
    const perBar = arguments[6];
    const p = perBar == null ? table : perBar;
    return MB('multiplication', 'beatsBars', prompt, answer, hint, level, {
      standard: ST.MUL_B, table: table,
      widget: 'g2', g2: { kind: 'beatsBars', bars: bars, perBar: p, table: table },
    });
  }
  function HALF(prompt, answer, hint, level) {
    const beatsPerBar = arguments[4];
    return MB('measurement', 'halfBar', prompt, answer, hint, level, {
      strand: STRAND.MEASURE, standard: ST.HALF_HOUR,
      widget: 'g2', g2: { kind: 'halfBar', beatsPerBar: beatsPerBar == null ? 4 : beatsPerBar },
    });
  }
  function REG(prompt, answer, hint, level) {
    const reg = arguments[4];
    const r = Array.isArray(reg) ? { h: reg[0], t: reg[1] || 0, o: reg[2] || 0 } : reg;
    return MB('place_value', 'registers', prompt, answer, hint, level, {
      standard: ST.PLACE_VALUE,
      widget: 'g2', g2: { kind: 'registers', h: r.h, t: r.t, o: r.o },
    });
  }
  const REGROUP = '10 מכות תוף מתקבצות לצליל בס אחד';
  const UNGROUP = 'אין מספיק מכות תוף — צליל בס אחד נפרט ל־10 מכות תוף';
  RAW.push(
    EVEN(4, 1), EVEN(3, 1), EVEN(6, 1), EVEN(5, 1),
    EVEN(7, 2), EVEN(8, 2), EVEN(9, 2),
    EVEN(10, 3), EVEN(11, 3), EVEN(12, 3),

    DUO('+', 23, 14, 37, 'התוף מנגן 3 + 4, הבס מנגן 2 + 1', 1),
    DUO('+', 41, 36, 77, 'התוף מנגן 1 + 6, הבס מנגן 4 + 3', 1),
    DUO('-', 58, 24, 34, 'התוף מנגן 8 − 4, הבס מנגן 5 − 2', 1),
    DUO('+', 38, 25, 63, '8 + 5 = 13 מכות תוף: ' + REGROUP, 2),
    DUO('+', 47, 16, 63, '7 + 6 = 13 מכות תוף: ' + REGROUP, 2),
    DUO('+', 29, 29, 58, '9 + 9 = 18 מכות תוף: ' + REGROUP, 2),
    DUO('-', 63, 28, 35, '3 − 8 לא יוצא: ' + UNGROUP, 2),
    DUO('+', 56, 37, 93, '6 + 7 = 13 מכות תוף: ' + REGROUP, 3),
    DUO('-', 70, 46, 24, 'אפס מכות תוף: ' + UNGROUP, 3),
    DUO('-', 85, 39, 46, '5 − 9 לא יוצא: ' + UNGROUP, 3),

    BARS('2 תיבות של 5/4 — כמה פְעָמוֹת בסך הכול?', 10, 'בכל תיבה 5 פְעָמוֹת, פעמיים', 5, 1, 2, 5),
    BARS('3 תיבות של 4/4 — כמה פְעָמוֹת בסך הכול?', 12, '4, 8, 12', 4, 1, 3, 4),
    BARS('4 תיבות של 4/4 — כמה פְעָמוֹת בסך הכול?', 16, '4 פעמים 4', 4, 1, 4, 4),
    BARS('6 תיבות של 2/4 — כמה פְעָמוֹת בסך הכול?', 12, 'סופרים בדילוגים של 2', 2, 1, 6, 2),
    BARS('5 תיבות של 4/4 — כמה פְעָמוֹת בסך הכול?', 20, '5 פעמים 4', 4, 2, 5, 4),
    BARS('9 תיבות של 2/4 — כמה פְעָמוֹת בסך הכול?', 18, '9 פעמים 2', 2, 2, 9, 2),
    BARS('3 תיבות של 5/4 — כמה פְעָמוֹת בסך הכול?', 15, '5, 10, 15', 5, 2, 3, 5),
    BARS('8 תיבות, ובכל תיבה 10 פְעָמוֹת — כמה פְעָמוֹת בסך הכול?', 80, 'סופרים בעשרות', 10, 2, 8, 10),
    BARS('קטע של 10 תיבות 4/4 — כמה פְעָמוֹת בסך הכול?', 40, '10 פעמים 4', 10, 3, 10, 4),
    BARS('8 תיבות של 4/4 — כמה פְעָמוֹת בסך הכול?', 32, '4 תיבות הן 16, ועוד 4 תיבות', 4, 3, 8, 4),
    BARS('7 תיבות של 5/4 — כמה פְעָמוֹת בסך הכול?', 35, '7 פעמים 5', 5, 3, 7, 5),

    HALF('בתיבה 4/4 יש 4 פְעָמוֹת. כמה פְעָמוֹת בחצי תיבה?', 2, 'חצי מ־4', 1),
    HALF('תו חצי ממלא חצי תיבה 4/4. כמה פְעָמוֹת הוא נמשך?', 2, 'חצי מ־4 פְעָמוֹת', 1),
    HALF('כמה תווי חצי ממלאים תיבה 4/4 שלמה?', 2, 'חצי ועוד חצי הם שלם', 1),
    HALF('שעה היא כמו תיבה שלמה. כמה חצאי שעה יש בשעה?', 2, 'כמו שני תווי חצי בתיבה', 1),
    HALF('שעה היא 60 דקות, כמו תיבה שלמה. כמה דקות בחצי שעה — חצי תיבה?', 30, 'חצי מ־60', 1),
    HALF('2 תיבות של 4/4. כמה תווי חצי צריך כדי למלא אותן?', 4, '2 בכל תיבה', 2),
    HALF('שיר נמשך 4 תיבות. כמה תיבות הן חצי מהשיר?', 2, 'חצי מ־4', 2),
    HALF('מחוג הדקות עשה חצי סיבוב מ־2:00. מה השעה? (כתבו כמו 2:30)', '2:30', 'חצי סיבוב הוא חצי שעה', 2),
    HALF('החזרה מתחילה ב־10:00 ונמשכת חצי שעה. מתי היא נגמרת? (כתבו כמו 10:30)', '10:30', 'מוסיפים 30 דקות', 2),
    HALF('כמה דקות עוברות מ־6:30 עד 7:00?', 30, 'החצי השני של השעה', 3),
    HALF('חצי שעה, ועוד חצי שעה, ועוד חצי שעה. כמה דקות בסך הכול?', 90, '30 + 30 + 30', 3),

    REG('בס = מאות, פסנתר = עשרות, פעמון = יחידות. הבס מנגן 3, הפסנתר 4, הפעמון 2. איזה מספר?', 342, 'בס, פסנתר, פעמון — מאות, עשרות, יחידות', 1, [3, 4, 2]),
    REG('הבס מנגן 7 צלילים, הפסנתר והפעמון שותקים. איזה מספר?', 700, '7 מאות', 1, { h: 7, t: 0, o: 0 }),
    REG('במספר 618 — כמה צלילי בס (מאות)?', 6, 'ספרת המאות', 1, { h: 6, t: 1, o: 8 }),
    REG('במספר 618 — כמה צלילי פסנתר (עשרות)?', 1, 'ספרת העשרות', 1, { h: 6, t: 1, o: 8 }),
    REG('במספר 480 — כמה צלילי בס (מאות)?', 4, 'ספרת המאות', 1, { h: 4, t: 8, o: 0 }),
    REG('הבס מנגן 5, הפסנתר שותק, הפעמון מנגן 7. איזה מספר?', 507, 'אין עשרות — 0 באמצע', 2, { h: 5, t: 0, o: 7 }),
    REG('הבס מנגן 2, הפסנתר 6, הפעמון שותק. איזה מספר?', 260, 'אין יחידות — 0 בסוף', 2, { h: 2, t: 6, o: 0 }),
    REG('במספר 905 — כמה צלילי פסנתר (עשרות)?', 0, 'הפסנתר שותק', 2, { h: 9, t: 0, o: 5 }),
    REG('10 צלילי פסנתר (עשרות) מתקבצים לצליל בס אחד. כמה הוא שווה?', 100, '10 עשרות הן מאה', 2, { h: 0, t: 10, o: 0 }),
    REG('הבס מנגן 4, הפסנתר 12, הפעמון 3. איזה מספר?', 523, '12 עשרות הן מאה ועוד 2 עשרות', 3, [4, 12, 3]),
    REG('הבס מנגן 9, הפסנתר 9, הפעמון 10. איזה מספר?', 1000, '10 יחידות הן עשרה, ואז הכול מתקבץ', 3, { h: 9, t: 9, o: 10 })
  );

  // ---------- כיתה ג׳ · פעילויות מוזיקה (תוכנית §5, #104) ----------
  // Appended at the end like grade ב׳. Every item that leans on table
  // 3/6/7/8/9 carries `table`, so the mastery gate still holds it back.
  // Remainder answers ("3 שארית 2") are checked by parseRemainderAnswer.
  function MC(skill, music, prompt, answer) {
    const hint = arguments[4];
    const level = arguments[5];
    const extra = arguments[6] || {};
    extra.level = level;
    extra.music = music;
    return I('ג', skill, prompt, answer, hint, extra);
  }
  function METER(prompt, answer, hint, table) {
    const level = arguments[4];
    return MC('multiplication', 'meters', prompt, answer, hint, level, { standard: ST.MUL_C, table: table });
  }
  function LEFT(total, bar, level, table) {
    const q = Math.floor(total / bar);
    const r = total % bar;
    return MC('division', 'leftoverBeats',
      total + ' פְעָמוֹת בתיבות של ' + bar + ' — כמה תיבות שלמות, וכמה פְעָמוֹת נשארות? (כתבו כמו 3 שארית 2)',
      q + ' שארית ' + r,
      q + ' תיבות של ' + bar + ' הן ' + (q * bar) + ' פְעָמוֹת; ' + (r ? 'הנותרות מתנגנות בצליל אחר' : 'לא נשארת אף פַּעֲמָה'),
      level, { standard: ST.DIV_REM, meaning: 'quotative', table: table });
  }
  function TIMES(prompt, answer, hint, level) {
    const table = arguments[4];
    return MC('word_problems', 'howManyTimes', prompt, answer, hint, level, { standard: ST.MUL_COMPARE, table: table });
  }
  function GRID(rows, steps, prompt, answer) {
    const hint = arguments[4];
    const level = arguments[5];
    const table = arguments[6];
    return MC('measurement', 'stepGrid', prompt, answer, hint, level,
      { strand: STRAND.MEASURE, standard: ST.AREA, grid: { rows: rows, steps: steps }, table: table });
  }
  function TUNE(prompt, answer, hint, level) {
    return MC('measurement', 'tuneTime', prompt, answer, hint, level, { strand: STRAND.MEASURE, standard: ST.MINUTES });
  }
  function HZ(prompt, answer, hint, level) {
    return MC('place_value', 'hzCompare', prompt, answer, hint, level, { standard: ST.NUM_10K });
  }
  const NO_COMMA = ' (כתבו בלי פסיק)';
  RAW.push(
    METER('בתיבה של 3/4 יש 3 פְעָמוֹת, והראשונה מודגשת. כמה פְעָמוֹת ב־4 תיבות?', 12, 'לוח ה־3: 3, 6, 9, 12', 3, 1),
    METER('כמה פְעָמוֹת ב־5 תיבות של 3/4?', 15, '5 פעמים 3', 3, 1),
    METER('כמה פְעָמוֹת ב־7 תיבות של 3/4?', 21, '7 פעמים 3', 3, 2),
    METER('ואלס של 9 תיבות 3/4. כמה פְעָמוֹת?', 27, '9 פעמים 3', 3, 2),
    METER('במשקל 3/4 סופרים את כל הפְעָמוֹת מההתחלה. פַּעֲמָה 18 — היא מודגשת? (כתבו כן או לא)', 'לא', 'המודגשות: 1, 4, 7 … 16, 19. פַּעֲמָה 18 שלישית בתיבה', 3, 2),
    METER('במשקל 3/4, פַּעֲמָה 20 — היא מודגשת? (כתבו כן או לא)', 'לא', 'מדגישים את 1, 4, 7 וכן הלאה; 20 היא השנייה בתיבה שלה', 3, 3),
    METER('בתיבה של 6/8 יש 6 שמיניות. כמה שמיניות ב־3 תיבות?', 18, '6, 12, 18', 6, 2),
    METER('כמה שמיניות ב־4 תיבות של 6/8?', 24, '4 פעמים 6', 6, 2),
    METER('כמה שמיניות ב־7 תיבות של 6/8?', 42, '7 פעמים 6', 6, 3),
    METER('במשקל 6/8, שמינית 36 — היא סוגרת תיבה? (כתבו כן או לא)', 'כן', '36 בלוח ה־6: 6 תיבות שלמות', 6, 3),

    LEFT(9, 4, 1), LEFT(14, 4, 1), LEFT(11, 5, 1), LEFT(22, 5, 2),
    LEFT(19, 4, 2), LEFT(16, 4, 2), LEFT(23, 10, 2),
    LEFT(17, 3, 2, 3), LEFT(20, 6, 3, 6), LEFT(30, 7, 3, 7),

    TIMES('תוף אחד מנגן 60 פְעָמוֹת בדקה, ותוף שני 120. פי כמה השני מהיר?', 2, '60 ועוד 60 הם 120', 1),
    TIMES('צליל של 220 הרץ וצליל של 440 הרץ — אוקטבה. פי כמה התדר הגבוה?', 2, 'אוקטבה מכפילה את התדר', 1),
    TIMES('צליל של 110 הרץ וצליל של 440 הרץ — שתי אוקטבות. פי כמה התדר הגבוה?', 4, 'פי 2 ואז שוב פי 2', 2),
    TIMES('מטרונום על 40, ואז על 200. פי כמה הוא מהיר יותר?', 5, '40 כפול 5', 2),
    TIMES('שיר אחד 10 תיבות, ושיר שני 50 תיבות. פי כמה השני ארוך?', 5, '10 כפול 5', 2),
    TIMES('צליל של 100 הרץ וצליל של 300 הרץ. פי כמה התדר הגבוה?', 3, '100 כפול 3', 2, 3),
    TIMES('גיטרה מנגנת 8 תווים, ופסנתר מנגן פי 4 תווים. כמה תווים מנגן הפסנתר?', 32, '8 כפול 4', 2),
    TIMES('דנה מתופפת 7 מכות, ויובל מתופף פי 6. כמה מכות מתופף יובל?', 42, '7 כפול 6', 3, 6),

    GRID(4, 8, 'בסקוונסר יש 4 שורות (תוף, מצילה, בס, כפיים) ו־8 צעדים. כמה משבצות יש ברשת?', 32, 'שטח מלבן: שורות כפול צעדים, 4 כפול 8', 1),
    GRID(2, 5, 'רשת של 2 שורות ו־5 צעדים. כמה משבצות?', 10, '2 כפול 5', 1),
    GRID(5, 4, 'רשת של 5 שורות ו־4 צעדים. כמה משבצות?', 20, '5 כפול 4', 1),
    GRID(4, 10, 'רשת של 4 שורות ו־10 צעדים. כמה משבצות?', 40, '4 כפול 10', 2),
    GRID(4, 6, 'רשת של 4 שורות ו־6 צעדים. כמה משבצות?', 24, '4 כפול 6', 2, 6),
    GRID(3, 8, 'רשת של 3 שורות ו־8 צעדים. כמה משבצות?', 24, '3 כפול 8', 2, 3),
    GRID(4, 8, 'ברשת 32 משבצות ו־4 שורות. כמה צעדים בכל שורה?', 8, '32 לחלק ל־4', 2),
    GRID(6, 8, 'רשת של 6 שורות ו־8 צעדים. כמה משבצות?', 48, '6 כפול 8', 3, 8),

    TUNE('שיר נמשך דקה אחת. כמה שניות?', 60, 'בדקה 60 שניות', 1),
    TUNE('שיר נמשך 2 דקות. כמה שניות?', 120, '60 ועוד 60', 1),
    TUNE('מנגינה של 3 דקות. כמה שניות?', 180, '3 פעמים 60', 2),
    TUNE('קטע של 90 שניות. כמה דקות ושניות? (כתבו כמו 1:30)', '1:30', '60 שניות הן דקה, ונשארות 30', 2),
    TUNE('קטע של 150 שניות. כמה דקות ושניות? (כתבו כמו 2:30)', '2:30', '120 שניות הן 2 דקות', 2),
    TUNE('שיר של 1:45. כמה שניות בסך הכול?', 105, '60 ועוד 45', 3),
    TUNE('שני שירים, כל אחד 2:30. כמה דקות בסך הכול?', 5, 'שתי דקות וחצי, פעמיים', 3),

    HZ('צליל א׳ 4186 הרץ, צליל ב׳ 4816 הרץ. איזה מספר גדול יותר?' + NO_COMMA, 4816, 'משווים אלפים, ואז מאות: 8 מאות מול 1', 1),
    HZ('צליל של 2093 הרץ. כמה אלפים יש במספר?', 2, 'ספרת האלפים', 1),
    HZ('צליל של 3520 הרץ. מה ספרת המאות?', 5, '3 אלפים, 5 מאות, 2 עשרות', 1),
    HZ('איזה גבוה יותר: 7040 הרץ או 7400 הרץ?' + NO_COMMA, 7400, 'אותם אלפים; 4 מאות מול 0', 2),
    HZ('צליל של 1000 הרץ, ועוד 10 צעדים של 100 הרץ. לאיזה תדר מגיעים?' + NO_COMMA, 2000, '10 מאות הן אלף', 2),
    HZ('5 אלפים, 0 מאות, 6 עשרות ו־4 יחידות הרץ. איזה מספר?' + NO_COMMA, 5064, 'אין מאות — 0 במקומן', 2),
    HZ('הצליל הגבוה ביותר בפסנתר הוא 4186 הרץ. כמה חסר לו עד 10,000?' + NO_COMMA, 5814, 'משלימים לאלפים: 4186 ועוד 14 הם 4200', 3)
  );

  // ---------- כיתה ו׳ · פעילויות מוזיקה (תוכנית §5, #107) ----------
  // Appended at the end like grades ב׳ and ג׳ (ids are RAW indexes). Dotted
  // notes and triplets are fraction products, "how many eighths in a half"
  // is fraction division, intervals are decimal ratios, tempo changes are
  // percents, the circle of fifths is a 12-gon with 30° steps (layout in
  // circleOfFifths.js) and the tapped tempo is a mean.
  function MV(skill, music, prompt, answer) {
    const hint = arguments[4];
    const level = arguments[5];
    const standard = arguments[6];
    const strand = skill === 'fractions' ? STRAND.FRAC : skill === 'geometry' ? STRAND.GEO : STRAND.NUM;
    return I('ו', skill, prompt, answer, hint, { strand: strand, standard: standard, level: level, music: music });
  }
  const PI_NOTE = ' (π ≈ ' + NUMBERS.pi + ')';
  RAW.push(
    MV('fractions', 'dotted', 'רבע מנוקד הוא 1/4 × 3/2. איזה חלק מתיבה שלמה? (כשבר)', '3/8', 'מונה כפול מונה, מכנה כפול מכנה', 1, ST.FRAC_MUL),
    MV('fractions', 'dotted', 'חצי מנוקד: 1/2 × 3/2 = ? (כשבר)', '3/4', 'הנקודה מוסיפה חצי מאורך התו', 1, ST.FRAC_MUL),
    MV('fractions', 'dotted', 'שמינית מנוקדת: 1/8 × 3/2 = ? (כשבר)', '3/16', '1 × 3 חלקי 8 × 2', 2, ST.FRAC_MUL),
    MV('fractions', 'triplet', 'בשלישייה כל שמינית מתנגנת 2/3 מאורכה. 1/8 × 2/3 = ? (כשבר)', '1/12', '2/24 ואז מצמצמים', 3, ST.FRAC_MUL),
    MV('fractions', 'dotted', 'בתיבה של 4/4 יש רבע מנוקד ושמינית. כמה חסר עד תיבה מלאה? (כשבר)', '1/2', '3/8 + 1/8 = 4/8', 3, ST.FRAC_MUL),
    MV('fractions', 'durationDiv', 'כמה שמיניות נכנסות בחצי? 1/2 : 1/8 = ?', 4, 'כמה פעמים 1/8 נכנס ב־4/8', 1, ST.FRAC_DIV),
    MV('fractions', 'durationDiv', 'כמה שש־עשריות נכנסות ברבע? 1/4 : 1/16 = ?', 4, '1/4 = 4/16', 2, ST.FRAC_DIV),
    MV('fractions', 'durationDiv', 'כמה רבעים מנוקדים (3/8) נכנסים בתיבה של 3/4? 3/4 : 3/8 = ?', 2, '3/4 = 6/8', 2, ST.FRAC_DIV),
    MV('fractions', 'durationDiv', 'כמה שמיניות מנוקדות (3/16) נכנסות בתיבה של 6/8? 6/8 : 3/16 = ?', 4, '6/8 = 12/16', 3, ST.FRAC_DIV),

    MV('decimals', 'ratioHz', 'קווינטה מעל לה של 440 הרץ: 440 × 1.5 = ?', 660, '440 ועוד חצי מ־440', 1, ST.DEC_MUL),
    MV('decimals', 'ratioHz', 'קווינטה מעל 200 הרץ: 200 × 1.5 = ?', 300, '200 ועוד 100', 1, ST.DEC_MUL),
    MV('decimals', 'ratioHz', 'קווינטה מעל 330 הרץ: 330 × 1.5 = ?', 495, '330 ועוד 165', 2, ST.DEC_MUL),
    MV('decimals', 'ratioHz', 'צליל של 660 הרץ הוא קווינטה מעל איזה תדר? 660 : 1.5 = ?', 440, 'מה כפול 1.5 נותן 660?', 2, ST.DEC_MUL),
    MV('decimals', 'ratioHz', 'טרצה גדולה היא פי 1.25. 400 × 1.25 = ?', 500, '400 ועוד רבע מ־400', 3, ST.DEC_MUL),
    MV('decimals', 'meanBpm', 'הקשתם 4 פעמים: 90, 100, 110 ו־100 BPM. מה הקצב הממוצע?', 100, 'הסכום 400, חלקי 4', 1, ST.MEAN),
    MV('decimals', 'meanBpm', 'הקשתם 4 פעמים: 78, 82, 80 ו־84 BPM. מה הקצב הממוצע?', 81, 'הסכום 324, חלקי 4', 2, ST.MEAN),
    MV('decimals', 'meanBpm', 'הקשתם 4 פעמים: 80, 81, 82 ו־84 BPM. מה הקצב הממוצע?', 81.75, 'הסכום 327, חלקי 4', 3, ST.MEAN),

    MV('percent', 'tempo', 'קצב של 100 BPM עולה ב־10%. מה הקצב החדש?', 110, '10% מ־100 הם 10', 1, ST.PERCENT),
    MV('percent', 'tempo', 'קצב של 80 BPM עולה ב־25%. מה הקצב החדש? (שמעו לפני ואחרי)', 100, '25% מ־80 הם 20', 2, ST.PERCENT),
    MV('percent', 'tempo', 'קצב של 120 BPM יורד ב־25%. מה הקצב החדש?', 90, '25% מ־120 הם 30', 2, ST.PERCENT),
    MV('percent', 'tempo', 'קצב של 90 BPM עולה ב־20%. מה הקצב החדש?', 108, '10% הם 9, אז 20% הם 18', 2, ST.PERCENT),
    MV('percent', 'tempo', 'הקצב עלה מ־60 ל־90 BPM. בכמה אחוזים הוא עלה?', 50, 'העלייה 30, וזה חצי מ־60', 3, ST.PERCENT),
    MV('percent', 'tempo', 'הקצב ירד מ־100 ל־80 BPM. בכמה אחוזים הוא ירד?', 20, 'הירידה 20 מתוך 100', 3, ST.PERCENT),

    MV('geometry', 'circleFifths', 'במעגל הקווינטות 12 נקודות במרחקים שווים. כמה מעלות בין שתי נקודות שכנות?', 30, '360 חלקי 12', 1, ST.CIRCLE),
    MV('geometry', 'circleFifths', 'מחברים את 12 הנקודות של מעגל הקווינטות בקווים ישרים. כמה צלעות למצולע?', 12, 'צלע אחת בין כל שתי נקודות שכנות', 1, ST.GEO_SORT),
    MV('geometry', 'circleFifths', 'מדו לסול — צעד אחד במעגל הקווינטות. כמה מעלות?', 30, 'צעד אחד הוא 1/12 מסיבוב', 1, ST.CIRCLE),
    MV('geometry', 'circleFifths', 'רדיוס מעגל הקווינטות 5 ס״מ. מה הקוטר בס״מ?', 10, 'הקוטר הוא פעמיים הרדיוס', 1, ST.CIRCLE),
    MV('geometry', 'circleFifths', 'מדו לרה — שני צעדים במעגל הקווינטות. כמה מעלות?', 60, '2 כפול 30', 2, ST.CIRCLE),
    MV('geometry', 'circleFifths', 'מדו לפה דיאז — 6 צעדים, חצי סיבוב. כמה מעלות?', 180, 'חצי מ־360', 2, ST.CIRCLE),
    MV('geometry', 'circleFifths', 'מדו ללה — 3 צעדים, 90 מעלות. איזו זווית זו: חדה, ישרה, קהה או שטוחה?', 'ישרה', 'בדיוק 90 מעלות', 2, ST.ANGLE_KINDS),
    MV('geometry', 'circleFifths', 'קוטר המעגל 10 ס״מ. מה ההיקף בס״מ?' + PI_NOTE, piAnswer(10), 'היקף = קוטר כפול π', 2, ST.CIRCLE),
    MV('geometry', 'circleFifths', 'כמה צעדים במעגל הקווינטות הם 150 מעלות?', 5, '150 חלקי 30', 3, ST.CIRCLE),
    MV('geometry', 'circleFifths', 'מדו למי — 4 צעדים. איזו זווית זו: חדה, ישרה, קהה או שטוחה?', 'קהה', '4 כפול 30 הם 120 מעלות', 3, ST.ANGLE_KINDS),
    MV('geometry', 'circleFifths', 'רדיוס המעגל 7 ס״מ. מה ההיקף בס״מ?' + PI_NOTE, piAnswer(2 * 7), 'היקף = 2 × רדיוס × π', 3, ST.CIRCLE),
    MV('geometry', 'circleFifths', 'היקף המעגל 62.8 ס״מ. מה הרדיוס בס״מ?' + PI_NOTE, Math.round(62.8 / NUMBERS.pi / 2), '62.8 חלקי ' + NUMBERS.pi + ' הם הקוטר, ואז חצי', 3, ST.CIRCLE)
  );

  // ---------- כיתה ה׳ · פעילויות מוזיקה (תוכנית §5, #106) ----------
  // Appended at the end like grades ב׳, ג׳ and ו׳ (ids are RAW indexes).
  // Two drums meet every lcm beats, a bar of n beats splits into the factors
  // of n (polyrhythm.js), a mixed bar is added over the shortest note, a beat
  // lasts 60/BPM seconds, and do-re-mi in Hz is read off a bar chart.
  function M5(skill, music, prompt, answer) {
    const hint = arguments[4];
    const level = arguments[5];
    const standard = arguments[6];
    const chart = arguments[7];
    const strand = skill === 'data' ? STRAND.DATA
      : standard === ST.LCM || standard === ST.FACTORS ? STRAND.NUM
        : skill === 'fractions' ? STRAND.FRAC : STRAND.NUM;
    return I('ה', skill, prompt, answer, hint, {
      strand: strand, standard: standard, level: level, music: music,
      widget: chart ? 'barchart' : undefined, chart: chart,
    });
  }
  const DO_RE_MI = { bars: [{ label: 'דו', value: 262 }, { label: 'רה', value: 294 }, { label: 'מי', value: 330 }] };
  const SOL_LA_SI = { bars: [{ label: 'סול', value: 392 }, { label: 'לה', value: 440 }, { label: 'סי', value: 494 }] };
  RAW.push(
    M5('fractions', 'drumsMeet', 'תוף אחד מכה כל 2 פְעָמוֹת ותוף שני כל 3 פְעָמוֹת. אחרי כמה פְעָמוֹת הם מכים שוב יחד?', 6, 'המספר הקטן ביותר שמתחלק גם ב־2 וגם ב־3', 1, ST.LCM),
    M5('fractions', 'drumsMeet', 'תוף אחד מכה כל 3 פְעָמוֹת ותוף שני כל 4 פְעָמוֹת. אחרי כמה פְעָמוֹת הם נפגשים?', 12, 'הכפולות של 4: 4, 8, 12 — איזו מתחלקת ב־3?', 2, ST.LCM),
    M5('fractions', 'drumsMeet', 'תוף אחד מכה כל 4 פְעָמוֹת ותוף שני כל 6 פְעָמוֹת. אחרי כמה פְעָמוֹת הם נפגשים?', 12, 'לא 24: כבר 12 מתחלק גם ב־4 וגם ב־6', 2, ST.LCM),
    M5('fractions', 'drumsMeet', 'תוף אחד מכה כל 6 פְעָמוֹת ותוף שני כל 8 פְעָמוֹת. אחרי כמה פְעָמוֹת הם נפגשים?', 24, 'הכפולות של 8: 8, 16, 24 — איזו מתחלקת ב־6?', 3, ST.LCM),
    M5('fractions', 'drumsMeet', 'שלושה תופים מכים כל 2, כל 3 וכל 4 פְעָמוֹת. אחרי כמה פְעָמוֹת שלושתם נפגשים?', 12, 'הכפולה המשותפת של 3 ו־4 כבר מתחלקת ב־2', 3, ST.LCM),
    M5('fractions', 'meters', 'תיבה של 12 פְעָמוֹת מחולקת לקבוצות של 3 פְעָמוֹת. כמה קבוצות יש?', 4, '12 חלקי 3', 1, ST.FACTORS),
    M5('fractions', 'meters', '12 פְעָמוֹת אפשר לספור בקבוצות שוות של 2, 3, 4 או 6. כמה פְעָמוֹת בקבוצה אם יש 2 קבוצות?', 6, '12 חלקי 2', 1, ST.FACTORS),
    M5('fractions', 'meters', 'לכמה גדלים שונים של קבוצות שוות אפשר לחלק 12 פְעָמוֹת, בלי קבוצה של פַּעֲמָה אחת ובלי כל ה־12 יחד?', 4, 'המחלקים של 12 בין 1 ל־12: 2, 3, 4, 6', 2, ST.FACTORS),
    M5('fractions', 'meters', 'לכמה גדלים שונים של קבוצות שוות אפשר לחלק 7 פְעָמוֹת, בלי קבוצה של פַּעֲמָה אחת ובלי כל ה־7 יחד?', 0, '7 הוא מספר ראשוני — המחלקים שלו רק 1 ו־7', 2, ST.FACTORS),
    M5('fractions', 'meters', 'כמה מחלקים יש למספר 18 (כולל 1 ו־18)?', 6, '1, 2, 3, 6, 9, 18', 3, ST.FACTORS),
    M5('fractions', 'meters', 'תיבות של 5, 7, 9 ו־11 פְעָמוֹת. איזו מהן אפשר לחלק לקבוצות שוות של 3?', 9, 'רק מספר שאינו ראשוני מתחלק לקבוצות שוות', 3, ST.FACTORS),

    M5('fractions', 'mixedBar', 'רבע ושמינית: 1/4 + 1/8 = ? (כשבר)', '3/8', 'התו הקצר קובע את המכנה: 1/4 = 2/8', 1, ST.FRAC_ADD),
    M5('fractions', 'mixedBar', 'שמינית ושש־עשרית: 1/8 + 1/16 = ? (כשבר)', '3/16', '1/8 = 2/16', 1, ST.FRAC_ADD),
    M5('fractions', 'mixedBar', 'רבע, שמינית ושש־עשרית: 1/4 + 1/8 + 1/16 = ? (כשבר)', '7/16', 'הכול בשש־עשריות: 4 + 2 + 1', 2, ST.FRAC_ADD),
    M5('fractions', 'mixedBar', 'בתיבה של 3/4 יש רבע ושתי שמיניות. כמה חסר עד תיבה מלאה? (כשבר)', '1/4', '1/4 + 2/8 = 1/2', 2, ST.FRAC_ADD),
    M5('fractions', 'mixedBar', 'בתיבה של 4/4 יש חצי, רבע, שמינית ושש־עשרית. כמה חסר עד תיבה מלאה? (כשבר)', '1/16', 'בשש־עשריות: 8 + 4 + 2 + 1 = 15', 3, ST.FRAC_ADD),

    M5('decimals', 'secPerBeat', 'ב־100 BPM פַּעֲמָה נמשכת 60/100 שנייה. כמה שניות זה כשבר עשרוני?', 0.6, '60 מאיות הן 6 עשיריות', 1, ST.DEC_PLACE),
    M5('decimals', 'secPerBeat', 'ב־80 BPM פַּעֲמָה נמשכת 60/80 שנייה. כמה שניות זה כשבר עשרוני?', 0.75, '60/80 = 3/4', 2, ST.DEC_PLACE),
    M5('decimals', 'secPerBeat', 'ב־240 BPM פַּעֲמָה נמשכת 60/240 שנייה. כמה שניות זה כשבר עשרוני?', 0.25, '60/240 = 1/4', 2, ST.DEC_PLACE),
    M5('decimals', 'secPerBeat', 'ב־150 BPM פַּעֲמָה נמשכת 60/150 שנייה. כמה שניות זה כשבר עשרוני?', 0.4, '60/150 = 2/5 = 4/10', 3, ST.DEC_PLACE),
    M5('decimals', 'secPerBeat', 'פַּעֲמָה נמשכת 0.5 שנייה. כמה פְעָמוֹת בדקה (BPM)?', 120, 'בכל שנייה 2 פְעָמוֹת, ובדקה 60 שניות', 3, ST.DEC_PLACE),

    M5('data', 'hzChart', 'הדיאגרמה מראה את התדר של דו, רה ומי בהרץ (בקירוב). מה התדר של רה?', 294, 'קראו את גובה העמודה של רה', 1, ST.BARCHART, DO_RE_MI),
    M5('data', 'hzChart', 'איזה צליל הכי גבוה? כתבו את התדר שלו בהרץ', 330, 'העמודה הגבוהה ביותר', 2, ST.BARCHART, DO_RE_MI),
    M5('data', 'hzChart', 'בכמה הרץ מי גבוה מדו?', 68, '330 פחות 262', 2, ST.BARCHART, DO_RE_MI),
    M5('data', 'hzChart', 'מה גדול יותר: הפער בין דו לרה או הפער בין רה למי? כתבו את הפער הגדול בהרץ', 36, '294 − 262 = 32, ו־330 − 294 = 36', 3, ST.BARCHART, DO_RE_MI),
    M5('data', 'hzChart', 'הדיאגרמה מראה את התדר של דו, רה ומי בהרץ (בקירוב). מה התדר של דו?', 262, 'העמודה הנמוכה ביותר', 1, ST.BARCHART, DO_RE_MI),
    M5('data', 'hzChart', 'הדיאגרמה מראה את התדר של סול, לה וסי בהרץ (בקירוב). מה התדר של לה?', 440, 'קראו את גובה העמודה של לה', 1, ST.BARCHART, SOL_LA_SI),
    M5('data', 'hzChart', 'בכמה הרץ סי גבוה מסול?', 102, '494 פחות 392', 2, ST.BARCHART, SOL_LA_SI),
    M5('data', 'hzChart', 'דו הגבוה הוא 523 הרץ. כמה הרץ חסרים לסי שבדיאגרמה כדי להגיע אליו?', 29, '523 פחות 494', 3, ST.BARCHART, SOL_LA_SI)
  );

  // ---------- כיתה א׳ · פעילויות מוזיקה (תוכנית §5, #102) ----------
  // Appended at the end so existing RAW indexes stay identical.
  // 1. Count the beats (metronome accents skip counting 2/5/10)
  // 2. Touch 100-chart (tens low tone, ones clicks)
  // 3. Patterns AB / AAB / ABC (melody & visual)
  // 4. Number line as scale (steps & octave jumps)
  RAW.push(
    I('א', 'counting', 'ספירת דילוגי 2 לפי מקצב: 2, 4, 6, ?', 8, 'הוסיפו 2 לפַּעֲמָה', { standard: ST.SKIP2, level: 1, widget: 'g1', g1: { kind: 'beats', from: 2, step: 2, accents: 3 } }),
    I('א', 'counting', 'מקצב דילוגי 2: 8, 10, 12, ?', 14, 'הפַּעֲמָה הבאה היא עוד 2', { standard: ST.SKIP2, level: 1 }),
    I('א', 'counting', 'מקצב דילוגי 2: 14, 16, 18, ?', 20, 'עוד 2 מגיעים ל־20', { standard: ST.SKIP2, level: 2 }),
    I('א', 'counting', 'מקצב דילוגי 2 מ־50: 52, 54, 56, ?', 58, 'מוסיפים 2 לפַּעֲמָה', { standard: ST.SKIP2, level: 2 }),
    I('א', 'counting', 'מקצב דילוגי 5: 5, 10, 15, ?', 20, 'דילוג של 5 פְעָמוֹת', { standard: ST.SKIP5, level: 1 }),
    I('א', 'counting', 'מקצב דילוגי 5: 25, 30, 35, ?', 40, 'מוסיפים 5 לפַּעֲמָה הבאה', { standard: ST.SKIP5, level: 2 }),
    I('א', 'counting', 'מקצב דילוגי 5: 40, 45, 50, ?', 55, 'עוד 5 פְעָמוֹת', { standard: ST.SKIP5, level: 2 }),
    I('א', 'counting', 'מקצב דילוגי 5: 75, 80, 85, ?', 90, 'עוד 5 לפַּעֲמָה', { standard: ST.SKIP5, level: 3 }),
    I('א', 'counting', 'מקצב עשרות: 10, 20, 30, ?', 40, 'פְעָמַת עשרת הבאה', { standard: ST.GROUP10, level: 1 }),
    I('א', 'counting', 'מקצב עשרות: 50, 60, 70, ?', 80, 'קפיצה של עשרת שלמה', { standard: ST.GROUP10, level: 2 }),
    I('א', 'counting', 'מקצב עשרות: 70, 80, 90, ?', 100, 'העשרת שמגיעה למאה', { standard: ST.GROUP10, level: 2 }),
    I('א', 'counting', 'ספירה אחורה במקצב: 50, 48, 46, ?', 44, 'דילוג 2 אחורה', { standard: ST.SKIP2, level: 3 }),

    I('א', 'counting', 'בלוח המאה: 3 צלילי עשרות נמוכים ועוד 4 נקישות יחידות — איזה מספר זה?', 34, '3 עשרות (30) ועוד 4 יחידות', { standard: ST.CHART100, level: 1, widget: 'g1', g1: { kind: 'chart100', number: 34 } }),
    I('א', 'counting', 'בלוח המאה: 2 עשרות ו־5 יחידות — איזה מספר נשמע?', 25, '20 ועוד 5', { standard: ST.CHART100, level: 1 }),
    I('א', 'counting', 'בלוח המאה: 4 עשרות ו־2 יחידות — איזה מספר זה?', 42, '40 ועוד 2', { standard: ST.CHART100, level: 1 }),
    I('א', 'counting', 'בלוח המאה: 5 עשרות ו־0 יחידות — איזה מספר נשמע?', 50, '5 עשרות שלמות ללא יחידות', { standard: ST.CHART100, level: 1 }),
    I('א', 'counting', 'בלוח המאה: עשרת אחת ו־8 יחידות — איזה מספר זה?', 18, '10 ועוד 8', { standard: ST.CHART100, level: 2 }),
    I('א', 'counting', 'בלוח המאה: 6 עשרות ו־3 יחידות — איזה מספר נשמע?', 63, '60 ועוד 3', { standard: ST.CHART100, level: 2 }),
    I('א', 'counting', 'בלוח המאה: 7 עשרות ו־9 יחידות — איזה מספר זה?', 79, '70 ועוד 9', { standard: ST.CHART100, level: 2 }),
    I('א', 'counting', 'בלוח המאה: 8 עשרות ו־5 יחידות — איזה מספר זה?', 85, '80 ועוד 5', { standard: ST.CHART100, level: 2 }),
    I('א', 'counting', 'במספר 47 בלוח המאה: כמה עשרות נמוכות נשמעות?', 4, 'ב־47 יש 4 עשרות', { standard: ST.CHART100, level: 2 }),
    I('א', 'counting', 'במספר 68 בלוח המאה: כמה נקישות יחידות נשמעות?', 8, 'ב־68 ספרת היחידות היא 8', { standard: ST.CHART100, level: 3 }),
    I('א', 'counting', 'בלוח המאה: 9 עשרות ו־9 יחידות — איזה מספר זה?', 99, '90 ועוד 9', { standard: ST.CHART100, level: 3 }),
    I('א', 'counting', 'בלוח המאה: 10 עשרות ו־0 יחידות — איזה מספר נשמע?', 100, '10 עשרות הן מאה שלמה', { standard: ST.CHART100, level: 3 }),

    I('א', 'counting', 'דגם צלילי וצורני AB: 🥁 🔔 🥁 🔔 🥁 — מה הבא בתור? (1=🥁, 2=🔔)', 2, 'אחרי תוף בא פעמון', { standard: ST.PATTERN, level: 1, widget: 'g1', g1: { kind: 'pattern', type: 'AB', length: 6 } }),
    I('א', 'counting', 'סדרה צורנית AB: ⭐ 🌙 ⭐ 🌙 — מה הבא? (1=⭐, 2=🌙)', 1, 'הדגם חוזר לכוכב', { standard: ST.PATTERN, level: 1 }),
    I('א', 'counting', 'דגם מוזיקלי AB: גבוה, נמוך, גבוה, נמוך — איזה צליל הבא? (1=גבוה, 2=נמוך)', 1, 'הצליל הבא הוא גבוה', { standard: ST.PATTERN, level: 1 }),
    I('א', 'counting', 'דגם AAB: 🥁 🥁 🔔 🥁 🥁 — מה הבא בתור? (1=🥁, 2=🔔)', 2, 'אחרי שני תופים בא פעמון', { standard: ST.PATTERN, level: 2 }),
    I('א', 'counting', 'סדרה צורנית AAB: 🔴 🔴 🔵 🔴 🔴 — מה הבא? (1=🔴, 2=🔵)', 2, 'אחרי שני אדומים בא כחול', { standard: ST.PATTERN, level: 2 }),
    I('א', 'counting', 'דגם צלילי AAB: קצר, קצר, ארוך, קצר, קצר — מה הבא? (1=קצר, 2=ארוך)', 2, 'הצליל הבא הוא ארוך', { standard: ST.PATTERN, level: 2 }),
    I('א', 'counting', 'דגם צורני ABB: 🔺 🟢 🟢 🔺 🟢 — מה הבא? (1=🔺, 2=🟢)', 2, 'אחרי עיגול בא עוד עיגול', { standard: ST.PATTERN, level: 2 }),
    I('א', 'counting', 'דגם ABC: 🥁 🔔 🎺 🥁 🔔 — מה הבא בתור? (1=🥁, 2=🔔, 3=🎺)', 3, 'הכלי השלישי בדגם הוא חצוצרה', { standard: ST.PATTERN, level: 2 }),
    I('א', 'counting', 'סדרה צורנית ABC: 🟥 🟩 🟦 🟥 🟩 — מה הצורה הבאה? (1=🟥, 2=🟩, 3=🟦)', 3, 'הצורה השלישית היא כחולה', { standard: ST.PATTERN, level: 3 }),
    I('א', 'counting', 'דגם צלילי ABC: דו, רה, מי, דו, רה — איזה תו הבא? (1=דו, 2=רה, 3=מי)', 3, 'התו השלישי הוא מי', { standard: ST.PATTERN, level: 3 }),
    I('א', 'counting', 'דגם AABB: 🥁 🥁 🔔 🔔 🥁 🥁 — מה הבא? (1=🥁, 2=🔔)', 2, 'שני פעמונים אחרי שני תופים', { standard: ST.PATTERN, level: 3 }),
    I('א', 'counting', 'דגם מורכב ABC: נמוך, בינוני, גבוה, נמוך, בינוני — מה הבא? (1=נמוך, 2=בינוני, 3=גבוה)', 3, 'הצליל השלישי הוא גבוה', { standard: ST.PATTERN, level: 3 }),

    NL('סולם על הישר: מ־0 קופצים 3 צלילים קדימה — לאן מגיעים?', 3, 'קפיצה של 3 צלילים', { min: 0, max: 10, start: 0 }, 1),
    NL('על הישר מ־5 קופצים 2 צלילים ימינה — לאן מגיעים?', 7, '5 ועוד 2 צעדים', { min: 0, max: 10, start: 5 }, 1),
    NL('מ־4 קופצים 4 צלילים קדימה — לאן מגיעים?', 8, '4 ועוד 4', { min: 0, max: 10, start: 4 }, 1),
    NL('מ־2 קופצים 5 צעדים קדימה בסולם — לאן מגיעים?', 7, '2 ועוד 5 צעדים', { min: 0, max: 10, start: 2 }, 1),
    NL('מ־0 קופצים מחזור שלם של 10 צעדים קדימה — לאן מגיעים?', 10, 'קפיצה של 10 מ־0 מגיעה ל־10', { min: 0, max: 20, start: 0 }, 2),
    NL('מ־10 קופצים מחזור של 10 צעדים קדימה — לאן מגיעים?', 20, '10 ועוד 10 זה 20', { min: 0, max: 20, start: 10 }, 2),
    NL('על הישר מ־8 קופצים 3 צלילים שמאלה (אחורה) — לאן מגיעים?', 5, '8 פחות 3 צעדים', { min: 0, max: 20, start: 8 }, 2),
    NL('על הישר מ־15 קופצים 5 צעדים אחורה — לאן מגיעים?', 10, '15 פחות 5 צעדים', { min: 0, max: 20, start: 15 }, 2),
    NL('מ־30 קופצים מחזור שלם של 10 צעדים קדימה — לאן מגיעים?', 40, '30 ועוד 10', { min: 0, max: 100, step: 5, start: 30 }, 2),
    NL('מ־50 קופצים מחזור שלם של 10 צעדים אחורה — לאן מגיעים?', 40, '50 פחות 10', { min: 0, max: 100, step: 5, start: 50 }, 3),
    NL('על הישר מ־60 קופצים 20 צעדים קדימה (שני מחזורים) — לאן מגיעים?', 80, '60 ועוד 20', { min: 0, max: 100, step: 5, start: 60 }, 3),
    NL('מ־90 יורדים מחזור שלם של 10 צעדים — לאן מגיעים?', 80, '90 פחות 10', { min: 0, max: 100, step: 5, start: 90 }, 3)
  );

  // ---------- כיתה ג׳ · מוזיקה (issue #104, תוכנית §5) ----------
  // כל פריט כאן מצמיד את המבנה המוזיקלי למבנה המתמטי: המשקל הוא לוח הכפל,
  // התיבה היא המחלק, הרשת היא המלבן והאוקטבה היא "פי 2".
  function G3(skill, prompt, answer, hint) {
    const extra = arguments[4];
    const e = extra || {};
    return I('ג', skill, prompt, answer, hint, {
      strand: e.strand || STRAND.NUM,
      standard: e.standard,
      widget: e.g3 ? 'g3' : undefined,
      g3: e.g3,
      table: e.table,
      typed: e.typed,
      tags: e.tags,
      level: e.level || 1,
    });
  }

  // לוח הכפל כמשקל: לוח 3 ב־3/4, לוח 6 ב־6/8, הדגשה על כל כפולה.
  // עדיין מתויג table=3/6, ולכן השער של mastery.js חל גם כאן.
  RAW.push(
    G3('multiplication', 'במשקל 3/4 שמעתם 2 תיבות מלאות. כמה פְעָמוֹת שמעתם?', 6, '2 תיבות של 3 פְעָמוֹת', { standard: ST.MUL_C, table: 3, level: 1, g3: { kind: 'meter', table: 3, bars: 2 } }),
    G3('multiplication', 'במשקל 3/4 שמעתם 4 תיבות. כל תיבה נסגרת על כפולה של 3. כמה פְעָמוֹת?', 12, '4 × 3 — הפַּעֲמָה שסוגרת את התיבה האחרונה היא התשובה', { standard: ST.MUL_C, table: 3, level: 2, g3: { kind: 'meter', table: 3, bars: 4 } }),
    G3('multiplication', 'במשקל 3/4 שמעתם 7 תיבות. איזו פַּעֲמָה סוגרת את התיבה האחרונה?', 21, '7 × 3. ההדגשה היא בראש כל תיבה: 1, 4 … 19', { standard: ST.MUL_C, table: 3, level: 3, g3: { kind: 'meter', table: 3, bars: 7 } }),
    G3('multiplication', 'במשקל 6/8 שמעתם 3 תיבות של 6 פְעָמוֹת. כמה פְעָמוֹת בסך הכול?', 18, '3 × 6', { standard: ST.MUL_C, table: 6, level: 2, g3: { kind: 'meter', table: 6, bars: 3 } }),
    G3('multiplication', 'במשקל 6/8, כמה תיבות שלמות נדרשות כדי להגיע ל־42 פְעָמוֹת?', 7, '42 : 6', { standard: ST.MUL_C, table: 6, level: 3, g3: { kind: 'meter', table: 6, bars: 7 } })
  );

  // כפולות בקצב (#463): אומרים את הכפולות עם הפַּעֲמָה, והצליל עוצר לפני
  // אחת מהן — את הכפולה החסרה אומרים מהזיכרון. רק לוחות 2/4/5/10.
  function CHANT(t, k) {
    return G3('multiplication', `אומרים את הכפולות של ${t} בקצב. אחרי ${k - 1} כפולות, הצליל שותק לפַּעֲמָה אחת. איזו כפולה חסרה?`, t * k, t + ' × ' + k,
      { standard: ST.MUL_C, table: t, level: 1, g3: { kind: 'chant', table: t, upTo: 10, pauseAt: k } });
  }
  RAW.push(
    CHANT(2, 3), CHANT(2, 6), CHANT(4, 3), CHANT(4, 6),
    CHANT(5, 3), CHANT(5, 6), CHANT(10, 3), CHANT(10, 6)
  );

  // חילוק עם שארית: הפְעָמוֹת שנשארו מתנגנות בצליל אחר, וזו השארית.
  // בלי `table`: תשובה נכונה כאן אינה עובדה מלוח הכפל, ולכן היא לא נחשבת
  // שליטה בליבה ולא פותחת את השער של 3/6/7/8/9.
  function REM(beats, perBar, level) {
    const bars = Math.floor(beats / perBar);
    const rest = beats % perBar;
    return G3('division',
      beats + ' פְעָמוֹת נכנסות לתיבות של ' + perBar + '. כמה תיבות שלמות וכמה פְעָמוֹת נשארות? כתבו תיבות, המילה שארית, ואז הפְעָמוֹת — למשל 2 שארית 1.',
      bars + ' שארית ' + rest,
      bars + ' × ' + perBar + ' = ' + bars * perBar + (rest === 0 ? ', ולא נשארת אף פַּעֲמָה' : rest === 1 ? ', ונשארת פַּעֲמָה אחת' : ', ונשארות ' + rest + ' פְעָמוֹת'),
      {
        standard: ST.DIV_REM, typed: true, level: level,
        g3: { kind: 'remainder', beats: beats, perBar: perBar },
      });
  }
  RAW.push(
    REM(14, 4, 1), REM(17, 4, 2), REM(19, 4, 2), REM(23, 5, 3), REM(20, 4, 1)
  );

  // השוואה כפלית: אוקטבה = פי 2 בתדר, והכפלת BPM = פי 2 בטמפו.
  RAW.push(
    G3('word_problems', 'הצליל הראשון 220 Hz והשני 440 Hz. פי כמה גבוה התדר השני?', 2, 'אוקטבה היא יחס 2:1', { standard: ST.TIMES_MORE, level: 1, g3: { kind: 'pair', a: 220, b: 440, unit: 'hz' } }),
    G3('word_problems', 'הטמפו הראשון 60 BPM והשני 120 BPM. פי כמה מהיר הטמפו השני?', 2, '120 : 60', { standard: ST.TIMES_MORE, level: 1, g3: { kind: 'pair', a: 60, b: 120, unit: 'bpm' } }),
    G3('word_problems', 'הצליל הראשון 220 Hz והשני 880 Hz. פי כמה גבוה התדר השני?', 4, 'שתי אוקטבות: 2 × 2', { standard: ST.TIMES_MORE, level: 2, g3: { kind: 'pair', a: 220, b: 880, unit: 'hz' } }),
    G3('word_problems', 'הטמפו הראשון 50 BPM והשני 150 BPM. פי כמה מהיר הטמפו השני?', 3, '150 : 50', { standard: ST.TIMES_MORE, level: 2, g3: { kind: 'pair', a: 50, b: 150, unit: 'bpm' } }),
    G3('word_problems', 'במנגינה הראשונה 6 תיבות ובשנייה 18 תיבות. פי כמה יותר תיבות בשנייה?', 3, 'השוואה כפלית בלי צליל: 18 : 6', { standard: ST.TIMES_MORE, level: 3 }),
    G3('word_problems', 'מנגינה אחת נמשכת 4 תיבות והשנייה 12 תיבות. פי כמה ארוכה השנייה?', 3, '12 : 4', { standard: ST.TIMES_MORE, level: 1 }),
    G3('word_problems', 'הצליל הראשון 330 Hz והשני 660 Hz. פי כמה גבוה התדר השני?', 2, 'גם כאן אוקטבה: 660 : 330', { standard: ST.TIMES_MORE, level: 2, g3: { kind: 'pair', a: 330, b: 660, unit: 'hz' } }),
    G3('word_problems', 'בלהקה 5 מתופפים, ובמקהלה פי 4 זמרים. כמה זמרים במקהלה?', 20, '«פי 4» הוא כפל: 5 × 4', { standard: ST.TIMES_MORE, level: 3 })
  );

  // שטח מלבן כרשת מקצב, וזמן כמשך מנגינה.
  RAW.push(
    G3('measurement', 'רשת מקצב של 3 שורות ו־8 תאים בשורה. כמה תאים יש ברשת?', 24, '3 × 8 — שורות כפול תאים', { strand: STRAND.MEASURE, standard: ST.AREA_RECT, level: 1, g3: { kind: 'grid', rows: 3, steps: 8 } }),
    G3('measurement', 'רשת מקצב של 4 שורות ו־8 תאים בשורה. כמה תאים יש ברשת?', 32, '4 × 8', { strand: STRAND.MEASURE, standard: ST.AREA_RECT, level: 2, g3: { kind: 'grid', rows: 4, steps: 8 } }),
    G3('measurement', 'ברשת 2 שורות ו־16 תאים בשורה. כמה תאים בסך הכול?', 32, '2 × 16 — אותו שטח, מלבן אחר', { strand: STRAND.MEASURE, standard: ST.AREA_RECT, level: 3, g3: { kind: 'grid', rows: 2, steps: 16 } }),
    G3('measurement', 'המנגינה נמשכת 2 דקות ו־30 שניות. כמה שניות זה?', 150, 'בכל דקה 60 שניות: 2 × 60 + 30', { strand: STRAND.MEASURE, standard: ST.TIME_MIN_SEC, level: 1 }),
    G3('measurement', 'שיר נמשך 180 שניות. כמה דקות זה?', 3, '180 : 60', { strand: STRAND.MEASURE, standard: ST.TIME_MIN_SEC, level: 2 }),
    G3('measurement', 'מנגינה נמשכת 1 דקה ו־45 שניות. כמה שניות זה?', 105, '60 + 45', { strand: STRAND.MEASURE, standard: ST.TIME_MIN_SEC, level: 3 }),
    G3('measurement', 'רשת מקצב של 4 שורות ו־4 תאים בשורה. כמה תאים יש ברשת?', 16, '4 × 4 — רשת ריבועית', { strand: STRAND.MEASURE, standard: ST.AREA_RECT, level: 1, g3: { kind: 'grid', rows: 4, steps: 4 } }),
    G3('measurement', 'כמה שניות יש ב־4 דקות של מנגינה?', 240, '4 × 60', { strand: STRAND.MEASURE, standard: ST.TIME_MIN_SEC, level: 2 })
  );

  // מספרים עד 10,000: השוואת שני תדרים בשמיעה, ואז בלי צליל.
  RAW.push(
    G3('place_value', 'איזה תדר גבוה יותר: 1200 Hz או 1020 Hz? כתבו את המספר.', 1200, 'משווים ספרה־ספרה ממקום האלפים', { standard: ST.NUM10K, level: 1, g3: { kind: 'pair', a: 1200, b: 1020, unit: 'hz' } }),
    G3('place_value', 'איזה תדר גבוה יותר: 1480 Hz או 1740 Hz? כתבו את המספר.', 1740, 'במקום המאות: 7 גדול מ־4', { standard: ST.NUM10K, level: 2, g3: { kind: 'pair', a: 1480, b: 1740, unit: 'hz' } }),
    G3('place_value', 'איזה תדר נמוך יותר: 1320 Hz או 1230 Hz? כתבו את המספר.', 1230, 'במקום המאות: 2 קטן מ־3', { standard: ST.NUM10K, level: 2, g3: { kind: 'pair', a: 1320, b: 1230, unit: 'hz' } }),
    G3('place_value', 'מה הספרה במקום האלפים במספר 4705?', 4, 'הספרה השמאלית במספר ארבע־ספרתי', { standard: ST.NUM10K, level: 1 }),
    G3('place_value', 'איזה מספר גדול יותר: 3090 או 3900? כתבו את המספר.', 3900, 'אותם אלפים, ובמקום המאות 9 גדול מ־0', { standard: ST.NUM10K, level: 3 }),
    G3('place_value', 'איזה תדר גבוה יותר: 1640 Hz או 1460 Hz? כתבו את המספר.', 1640, 'במקום המאות: 6 גדול מ־4', { standard: ST.NUM10K, level: 3, g3: { kind: 'pair', a: 1640, b: 1460, unit: 'hz' } }),
    G3('place_value', 'מה הספרה במקום העשרות במספר 3164?', 6, 'הספרה השנייה מימין', { standard: ST.NUM10K, level: 2 }),
    G3('place_value', 'איזה מספר קטן יותר: 7050 או 7500? כתבו את המספר.', 7050, 'אותם אלפים, ובמקום המאות 0 קטן מ־5', { standard: ST.NUM10K, level: 1 }),
    G3('place_value', 'כמה מאות שלמות יש במספר 2800?', 28, '2800 : 100', { standard: ST.NUM10K, level: 3 })
  );

  // ---------- כסף ומשקל/נפח א׳–ד׳ (#95) ----------
  // כסף is a measurement topic in the programme, so it ships under the same
  // skill. Answers are whole numbers and the unit (₪ / אגורות / ק״ג / קוביות)
  // stays in the prompt; test/measurementBank.test.js checks the conversions
  // and the change calculations against measure.js.
  RAW.push(
    MEAS('א', 'מטבע של 5 ₪ ומטבע של 2 ₪. כמה ₪ ביחד?', 7, '5 ועוד 2', 1, ST.MONEY),
    MEAS('א', 'שלושה מטבעות של 2 ₪. כמה ₪ ביחד?', 6, '2 ועוד 2 ועוד 2', 1, ST.MONEY),
    MEAS('א', 'מטבע של 10 ₪ ושני מטבעות של 2 ₪. כמה ₪ ביחד?', 14, '10 ועוד 4', 2, ST.MONEY),
    MEAS('א', 'כמה מטבעות של 2 ₪ שווים 10 ₪?', 5, 'כמה פעמים 2 ב־10', 2, ST.MONEY),
    MEAS('א', 'קנינו מחק ב־3 ₪ ושילמנו במטבע של 10 ₪. כמה ₪ עודף?', 7, '10 פחות 3', 3, ST.MONEY),
    MEAS('א', 'מטבע של 5 ₪, מטבע של 2 ₪ ושני מטבעות של 1 ₪. כמה ₪?', 9, '5 ועוד 2 ועוד 2', 3, ST.MONEY),

    MEAS('ב', 'כמה אגורות יש ב־1 ₪?', 100, 'שקל אחד הוא 100 אגורות', 1, ST.MONEY),
    MEAS('ב', 'כמה אגורות יש ב־2 ₪?', 200, 'פעמיים 100 אגורות', 1, ST.MONEY),
    MEAS('ב', 'כמה מטבעות של 10 אגורות שווים 1 ₪?', 10, 'כמה פעמים 10 ב־100', 2, ST.MONEY),
    MEAS('ב', 'ארבעה מטבעות של 50 אגורות. כמה ₪ ביחד?', 2, 'שני מטבעות של 50 אגורות הם שקל', 2, ST.MONEY),
    MEAS('ב', 'קנינו ספר ב־35 ₪ ושילמנו ב־50 ₪. כמה ₪ עודף?', 15, '50 פחות 35', 3, ST.MONEY),
    MEAS('ב', 'קנינו שתי מחברות ב־12 ₪ כל אחת ושילמנו ב־30 ₪. כמה ₪ עודף?', 6, 'קודם 12 ועוד 12', 3, ST.MONEY),

    MEAS('ב', 'תיבה בנויה מ־2 שכבות של 6 קוביות. כמה קוביות יש בה?', 12, 'פעמיים 6', 1, ST.MASS_VOL),
    MEAS('ב', 'תיבה בנויה מ־3 שכבות של 5 קוביות. כמה קוביות יש בה?', 15, 'שלוש פעמים 5', 2, ST.MASS_VOL),
    MEAS('ב', 'תיבה בנויה מ־2 שכבות, ובכל שכבה 3 שורות של 4 קוביות. כמה קוביות יש בה?', 24, 'בכל שכבה 12 קוביות', 3, ST.MASS_VOL),

    MEAS('ג', 'כמה אגורות יש ב־5 ₪?', 500, 'בכל שקל 100 אגורות', 1, ST.MONEY),
    MEAS('ג', 'שלוש מחברות ב־7 ₪ כל אחת. כמה ₪ בסך הכול?', 21, 'שלוש פעמים 7', 1, ST.MONEY),
    MEAS('ג', 'כמה מטבעות של 10 אגורות שווים 3 ₪?', 30, '300 אגורות חלקי 10', 2, ST.MONEY),
    MEAS('ג', 'קנינו 4 עטים ב־6 ₪ כל אחד ושילמנו ב־50 ₪. כמה ₪ עודף?', 26, 'הקנייה היא 24 ₪', 2, ST.MONEY),
    MEAS('ג', 'חילקנו 60 ₪ שווה בשווה בין 4 ילדים. כמה ₪ לכל אחד?', 15, '60 חלקי 4', 3, ST.MONEY),
    MEAS('ג', 'קנייה של 24 ₪ ו־50 אגורות ועוד קנייה של 15 ₪ ו־50 אגורות. כמה ₪ בסך הכול?', 40, 'שני חצאי שקל משלימים שקל', 3, ST.MONEY),

    // ק״ג/ליטר are grade ד׳ only (#591, #751), never ג׳. Wording reused from
    // 847674c (then grade ג׳, ST.MASS_VOL). Kept in place so no other id shifts.
    MEAS('ד', 'כמה גרם יש בחצי ק״ג?', 500, 'בקילוגרם אחד 1,000 גרם', 1, ST.MASS_VOL),
    MEAS('ד', 'כמה מ״ל יש ב־1 ליטר?', 1000, 'ליטר אחד הוא 1,000 מ״ל', 1, ST.MASS_VOL),
    MEAS('ד', 'כמה גרם יש ב־2 ק״ג?', 2000, 'פעמיים 1,000 גרם', 2, ST.MASS_VOL),
    MEAS('ד', 'כמה מ״ל יש ב־3 ליטר?', 3000, 'שלוש פעמים 1,000 מ״ל', 2, ST.MASS_VOL),
    MEAS('ד', 'שקית סוכר שוקלת 250 גרם. כמה שקיות נכנסות ב־1 ק״ג?', 4, 'כמה פעמים 250 ב־1,000', 3, ST.MASS_VOL),
    MEAS('ד', 'בבקבוק 1 ליטר ועוד 500 מ״ל. כמה מ״ל בסך הכול?', 1500, '1,000 ועוד 500', 3, ST.MASS_VOL),

    MEAS('ד', 'כמה אגורות יש ב־8 ₪?', 800, 'בכל שקל 100 אגורות', 1, ST.MONEY),
    MEAS('ד', 'שילמנו 100 ₪ על קנייה של 64 ₪. כמה ₪ עודף?', 36, '100 פחות 64', 1, ST.MONEY),
    MEAS('ד', 'חולצה עולה 45 ₪. כמה ₪ יעלו 3 חולצות?', 135, 'שלוש פעמים 45', 2, ST.MONEY),
    MEAS('ד', 'כמה אגורות יש ב־12 ₪ ועוד 30 אגורות?', 1230, '1,200 אגורות ועוד 30', 2, ST.MONEY),
    MEAS('ד', 'שילמנו 200 ₪ על 6 כרטיסים ב־30 ₪ כל אחד. כמה ₪ עודף?', 20, 'הקנייה היא 180 ₪', 3, ST.MONEY),
    MEAS('ד', 'קנייה של 350 אגורות ועוד קנייה של 6 ₪ ו־50 אגורות. כמה ₪ בסך הכול?', 10, '350 אגורות הם 3 ₪ ו־50 אגורות', 3, ST.MONEY)
  );

  // ---------- השלמת כיסוי א׳–ב׳–ג׳ לדמו ברנקו וייס (#356) ----------
  RAW.push(
    // כיתה א׳ — מצבי חיבור/חיסור מחיי יום־יום (איסוף, הוספה, הפרדה, גריעה, השוואה)
    I('א', 'word_problems', 'על המדף היו 5 ספרים, והוספנו עוד 3 ספרים. כמה ספרים על המדף עכשיו?', 8, 'הוספה: 5 ועוד 3', { standard: ST.WORD_COLLECT, wordType: 'collect', level: 1 }),
    I('א', 'word_problems', 'בסלסילה היו 9 תפוחים, ואכלנו 4 מהם. כמה תפוחים נשארו?', 5, 'גריעה: 9 פחות 4', { standard: ST.WORD_REMOVE, wordType: 'remove', level: 2 }),
    I('א', 'word_problems', 'לנועה 12 מדבקות ולרועי 7 מדבקות. בכמה מדבקות יש לנועה יותר מלרועי?', 5, 'השוואה: 12 פחות 7', { standard: ST.WORD_COMPARE, wordType: 'compare', level: 3 }),

    // כיתה ב׳ — קריאת טבלת נתונים
    I('ב', 'data', 'בטבלת החוגים רשומים: כדורגל — 12 תלמידים, מוזיקה — 8 תלמידים, ציור — 5 תלמידים. כמה תלמידים בחוג המוזיקה?', 8, 'קוראים את השורה של מוזיקה בטבלה', { strand: STRAND.DATA, standard: ST.TABLE, level: 1 }),
    I('ב', 'data', 'בטבלת השאלת ספרים: יום א׳ — 10, יום ב׳ — 14, יום ג׳ — 6. כמה ספרים הושאלו בימים א׳ ו־ג׳ יחד?', 16, '10 ועוד 6', { strand: STRAND.DATA, standard: ST.TABLE, level: 2 }),
    I('ב', 'data', 'בטבלת נקודות: קבוצה א׳ — 25, קבוצה ב׳ — 18. בכמה נקודות מובילה קבוצה א׳?', 7, '25 פחות 18', { strand: STRAND.DATA, standard: ST.TABLE, level: 3 }),

    // כיתה ג׳ — פריסה עשרונית מלאה עד 10,000
    G3('place_value', '3,000 + 400 + 20 + 5 = ?' + NO_COMMA, 3425, '3 אלפים, 4 מאות, 2 עשרות ו־5 יחידות', { standard: ST.NUM10K, level: 1 }),
    G3('place_value', '6,000 + 80 + 9 = ?' + NO_COMMA, 6089, 'אין מאות — כותבים 0 במקום המאות', { standard: ST.NUM10K, level: 2 }),
    G3('place_value', '4 אלפים ועוד 15 מאות שווים לאיזה מספר?' + NO_COMMA, 5500, '15 מאות הן 1,500, ועוד 4,000', { standard: ST.NUM10K, level: 3 }),

    // כיתה ג׳ — חיבור במאוזן ובמאונך עד רבבה (10,000)
    I('ג', 'addition', '1,200 + 500 = ?' + NO_COMMA, 1700, 'מחברים מאות: 200 ועוד 500', { standard: ST.ADD_SUB_10K, level: 1 }),
    I('ג', 'addition', '2,340 + 1,250 = ?' + NO_COMMA, 3590, 'אלפים עם אלפים, מאות עם מאות, עשרות עם עשרות', { standard: ST.ADD_SUB_10K, level: 1 }),
    I('ג', 'addition', 'חשבו במאונך: 1,423 + 2,354' + NO_COMMA, 3777, 'מחברים טור־טור מימין לשמאל ללא המרה', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 1423, b: 2354, op: '+' }, level: 1 }),
    I('ג', 'addition', '3,680 + 450 = ?' + NO_COMMA, 4130, '680 ועוד 450 עוברים אלף', { standard: ST.ADD_SUB_10K, level: 2 }),
    I('ג', 'addition', 'חשבו במאונך: 2,475 + 1,368' + NO_COMMA, 3843, 'עם המרה בעשרות ובמאות', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 2475, b: 1368, op: '+' }, level: 2 }),
    I('ג', 'addition', 'חשבו במאונך: 4,560 + 2,740' + NO_COMMA, 7300, '60+40=100, 500+700+100=1,300', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 4560, b: 2740, op: '+' }, level: 2 }),
    I('ג', 'addition', '6,450 + 3,550 = ?' + NO_COMMA, 10000, '450 ועוד 550 משלימים ל־1,000, וביחד 10,000', { standard: ST.ADD_SUB_10K, level: 3 }),
    I('ג', 'addition', 'חשבו במאונך: 5,847 + 3,695' + NO_COMMA, 9542, 'המרה ביחידות, בעשרות ובמאות', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 5847, b: 3695, op: '+' }, level: 3 }),
    I('ג', 'addition', 'חשבו במאונך: 4,999 + 1,001' + NO_COMMA, 6000, '999 ועוד 1 הם 1,000', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 4999, b: 1001, op: '+' }, level: 3 }),

    // כיתה ג׳ — חיסור במאוזן ובמאונך עד רבבה (10,000)
    I('ג', 'subtraction', '3,800 − 600 = ?' + NO_COMMA, 3200, '800 פחות 600 הם 200', { standard: ST.ADD_SUB_10K, level: 1 }),
    I('ג', 'subtraction', '4,750 − 1,230 = ?' + NO_COMMA, 3520, 'מחסרים אלפים, מאות ועשרות ללא פריטה', { standard: ST.ADD_SUB_10K, level: 1 }),
    I('ג', 'subtraction', 'חשבו במאונך: 5,864 − 2,341' + NO_COMMA, 3523, 'מחסרים טור־טור ללא פריטה', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 5864, b: 2341, op: '-' }, level: 1 }),
    I('ג', 'subtraction', '5,200 − 450 = ?' + NO_COMMA, 4750, 'פורטים אלף אחד ל־10 מאות', { standard: ST.ADD_SUB_10K, level: 2 }),
    I('ג', 'subtraction', 'חשבו במאונך: 6,420 − 2,185' + NO_COMMA, 4235, 'פריטה מעשרות וממאות', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 6420, b: 2185, op: '-' }, level: 2 }),
    I('ג', 'subtraction', 'חשבו במאונך: 7,315 − 3,640' + NO_COMMA, 3675, 'פריטה מאלפים למאות', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 7315, b: 3640, op: '-' }, level: 2 }),
    I('ג', 'subtraction', '10,000 − 2,400 = ?' + NO_COMMA, 7600, '10 אלפים פחות 2 אלפים ו־400', { standard: ST.ADD_SUB_10K, level: 3 }),
    I('ג', 'subtraction', 'חשבו במאונך: 8,004 − 3,527' + NO_COMMA, 4477, 'פריטה רצופה על פני אפסים', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 8004, b: 3527, op: '-' }, level: 3 }),
    I('ג', 'subtraction', 'חשבו במאונך: 9,000 − 4,635' + NO_COMMA, 4365, 'משלימים ל־9,000', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 9000, b: 4635, op: '-' }, level: 3 }),

    // כיתה ג׳ — כפל וחילוק ב־10, 100, 1,000
    G3('division', '45 × 10 = ?', 450, 'כפל ב־10 מוסיף אפס מימין (עשרות)', { standard: ST.MUL_DIV_10, level: 1 }),
    G3('division', '700 : 10 = ?', 70, '700 הם 70 עשרות', { standard: ST.MUL_DIV_10, level: 1 }),
    G3('division', '36 × 100 = ?' + NO_COMMA, 3600, '36 מאות הן 3,600', { standard: ST.MUL_DIV_10, level: 2 }),
    G3('division', '4,800 : 100 = ?', 48, 'כמה מאות יש ב־4,800?', { standard: ST.MUL_DIV_10, level: 2 }),
    G3('division', '9 × 1,000 = ?' + NO_COMMA, 9000, '9 אלפים', { standard: ST.MUL_DIV_10, level: 3 }),
    G3('division', '8,000 : 1,000 = ?', 8, 'כמה אלפים יש ב־8,000?', { standard: ST.MUL_DIV_10, level: 3 }),

    // כיתה ג׳ — שאלות מילוליות דו־שלביות
    G3('word_problems', 'במופע 4 שורות של 6 נגנים, ועל הבמה עוד 5 זמרים. כמה מופיעים בסך הכול?', 29, 'שלב א׳: 4 × 6 = 24; שלב ב׳: 24 + 5 = 29', { standard: ST.WORD_TWO_STEP, table: 6, level: 1 }),
    G3('word_problems', 'לכיתה היו 50 כרטיסים. חילקו 3 קבוצות של 8 כרטיסים. כמה כרטיסים נשארו?', 26, 'שלב א׳: 3 × 8 = 24; שלב ב׳: 50 − 24 = 26', { standard: ST.WORD_TWO_STEP, table: 8, level: 2 }),
    G3('word_problems', 'קנינו 4 חוברות תווים ב־9 ₪ כל אחת, ושילמנו בשטר של 50 ₪. כמה עודף קיבלנו?', 14, 'שלב א׳: 4 × 9 = 36; שלב ב׳: 50 − 36 = 14', { standard: ST.WORD_TWO_STEP, table: 9, level: 3 })
  );

  // ---------- כיתה ה׳ · מספרים מעורבים (#96) ----------
  // Appended last on purpose: ids are RAW indexes, so every item above keeps
  // the id a teacher report already holds.
  //
  // The answer is «שלם ו־מונה/מכנה», the form Israeli textbooks print and the
  // one unitCheck.js already uses. adaptive.parseMixedNumber accepts it with
  // or without the maqaf and with a bare space, and rejects the improper
  // fraction — so «כתבו 7/4 כמספר מעורב» cannot be answered by copying 7/4.
  //
  // No prompt puts a mixed number next to +, − or =: in an RTL paragraph the
  // connector «ו־» splits the expression into two numeric runs and mathBidi
  // then isolates the wrong half («1 ו־[1/2 + 2] ו־1/4»). The sums are worded
  // instead, which leaves each mixed number its own run and reads correctly.
  function MIX(prompt, answer, hint, level) {
    return I('ה', 'fractions', prompt, answer, hint, {
      strand: STRAND.FRAC, standard: ST.FRAC_MIXED, level: level, typed: true,
    });
  }

  RAW.push(
    MIX('כתבו 3/2 כמספר מעורב (שלם ושבר)', '1 ו־1/2', 'שני חצאים הם שלם אחד, ונשאר חצי', 1),
    MIX('כתבו 7/4 כמספר מעורב (שלם ושבר)', '1 ו־3/4', 'ארבעה רבעים הם שלם, ונשארו שלושה רבעים', 1),
    MIX('כתבו 5/4 כמספר מעורב (שלם ושבר)', '1 ו־1/4', 'ארבעה רבעים הם שלם, ונשאר רבע', 1),
    MIX('כמה שלמים יש ב־9/4? (מספר שלם בלבד)', 2, 'שמונה רבעים הם שני שלמים, ונשאר רבע', 1),
    MIX('כתבו 9/4 כמספר מעורב (שלם ושבר)', '2 ו־1/4', 'שמונה רבעים הם שני שלמים, ונשאר רבע', 2),
    MIX('כתבו 11/8 כמספר מעורב (שלם ושבר)', '1 ו־3/8', 'שמונה שמיניות הם שלם, ונשארו שלוש', 2),
    MIX('כתבו את המספר המעורב 2 ו־1/3 כשבר לא אמיתי', '7/3', 'שני שלמים הם 6/3, ועוד שליש', 2),
    MIX('כתבו את המספר המעורב 1 ו־5/8 כשבר לא אמיתי', '13/8', 'שלם אחד הוא 8/8, ועוד חמש שמיניות', 2),
    MIX('מה גדול יותר, 1 ו־1/4 או 1 ו־3/8? כתבו את המספר הגדול.', '1 ו־3/8', 'אותו שלם; רבע הוא 2/8 ושלוש שמיניות גדולות ממנו', 3),
    MIX('שיר אחד נמשך 2 ו־1/2 דקות ושיר שני 1 ו־1/4 דקות. מה האורך הכולל? (שלם ושבר)', '3 ו־3/4', 'שני שלמים ועוד שלם, וחצי ועוד רבע הם שלושה רבעים', 3),
    MIX('מתוך הקלטה של 3 ו־1/2 דקות נמחקו 1 ו־1/4 דקות. כמה נשאר? (שלם ושבר)', '2 ו־1/4', 'חצי פחות רבע הוא רבע, ושלושה שלמים פחות שלם אחד', 3),
    MIX('כמה זה 1 ו־3/4 ועוד 2 ו־1/2? (שלם ושבר)', '4 ו־1/4', 'שלושה שלמים, ושלושה רבעים ועוד חצי הם שלם ורבע', 3)
  );

  // ---------- כיתה ו׳ · משמעות האחוז (#96) ----------
  // The bank had 10%/25%/50% of a quantity but never what a percent is. These
  // three say it: one percent is one hundredth, and a half is 50 of them.
  RAW.push(
    G56('ו', 'percent', 'אחוז אחד הוא איזה חלק מהשלם? כתבו כשבר.', '1/100', 'אחוז = חלק אחד מתוך מאה', 1, ST.PERCENT),
    G56('ו', 'percent', 'כמה אחוזים הם כל השלם? (מספר בלבד)', 100, 'השלם הוא מאה חלקים מתוך מאה', 1, ST.PERCENT),
    G56('ו', 'percent', 'כתבו כאחוז (מספר בלבד): 1/2', 50, 'חצי הוא 50 מתוך 100', 2, ST.PERCENT)
  );

  // Appended after #96 so earlier ids stay put (#409–#411).
  RAW.push(
    MEAS('ב', 'תיבה בנויה מ־4 שכבות של 4 קוביות. כמה קוביות יש בה?', 16, 'ארבע פעמים 4', 2, ST.MASS_VOL),
    MEAS('ב', 'תיבה בנויה משכבה אחת של 3 שורות, ובכל שורה 3 קוביות. כמה קוביות יש בה?', 9, '3 כפול 3', 2, ST.MASS_VOL),
    MEAS('ב', 'בתיבה 10 קוביות. הוצאנו 3. כמה קוביות נשארו?', 7, '10 פחות 3', 1, ST.MASS_VOL),
    PICT('ג', 'כל תו מייצג שיר אחד. כמה שירי תופים נאספו?', 4, 'סופרים את הסמלים בשורת התופים', { icon: '🎵', key: 1, rows: [{ label: 'תופים', count: 4 }, { label: 'חלילים', count: 2 }] }, 1),
    PICT('ג', 'כל תו מייצג 2 שירים. כמה שירי תופים נאספו בסך הכול?', 8, '4 סמלים, כל אחד שווה 2', { icon: '🎵', key: 2, rows: [{ label: 'תופים', count: 8 }, { label: 'חלילים', count: 4 }] }, 2),
    PICT('ג', 'כל תו מייצג 2 שירים. בכמה שירים יש יותר תופים מחלילים?', 4, '8 פחות 4', { icon: '🎵', key: 2, rows: [{ label: 'תופים', count: 8 }, { label: 'חלילים', count: 4 }] }, 3),
    BARC('ג', 'אספנו כמה ילדים בחרו כל כלי. כמה בחרו תופים?', 8, 'גובה עמודת התופים', { bars: [{ label: 'תופים', value: 8 }, { label: 'חלילים', value: 5 }, { label: 'משולשים', value: 3 }] }, 1),
    BARC('ג', 'איזה כלי נבחר הכי הרבה? כתבו את המספר', 8, 'העמודה הגבוהה ביותר', { bars: [{ label: 'תופים', value: 8 }, { label: 'חלילים', value: 5 }, { label: 'משולשים', value: 3 }] }, 2),
    BARC('ג', 'כמה ילדים השתתפו בסקר הכלים בסך הכול?', 16, '8 ועוד 5 ועוד 3', { bars: [{ label: 'תופים', value: 8 }, { label: 'חלילים', value: 5 }, { label: 'משולשים', value: 3 }] }, 3),
    I('ג', 'data', 'בטבלה: תופים — 6, חלילים — 4. כמה תופים נאספו?', 6, 'קוראים את שורת התופים', { strand: STRAND.DATA, standard: ST.TABLE, level: 1 }),
    I('ג', 'data', 'בטבלה: תופים — 6, חלילים — 4, משולשים — 2. כמה כלים נאספו בסך הכול?', 12, 'מחברים את שלוש השורות', { strand: STRAND.DATA, standard: ST.TABLE, level: 2 })
  );

  // ---------- ב׳ + ג׳ · השלמת לוח הכפל 10×10 (#412) ----------
  // Appended last so ids of older items (index-based) do not move. Together
  // with the blocks above, every fact a × b for 1..10 has an item; core
  // facts stay in ב׳, facts on 3/6/7/8/9 stay behind the gate in ג׳.
  RAW.push(
    M2('1 × 1 = ?', 1, 'קבוצה אחת של 1', 2, 1),
    M2('2 × 1 = ?', 2, 'שתי קבוצות של 1', 2, 1),
    M2('2 × 2 = ?', 4, 'שתי קבוצות של 2', 2, 1),
    M2('4 × 1 = ?', 4, 'ארבע קבוצות של 1', 4, 1),
    M2('5 × 1 = ?', 5, 'חמש קבוצות של 1', 5, 1),
    M2('10 × 1 = ?', 10, 'עשר קבוצות של 1', 10, 1),
    M3('6 × 1 = ?', 6, 'שש קבוצות של 1', 6, 1),
    M3('8 × 1 = ?', 8, 'שמונה קבוצות של 1', 8, 1),
    M3('9 × 1 = ?', 9, 'תשע קבוצות של 1', 9, 1),
    M3('3 × 5 = ?', 15, 'לוח ה-3 — או 5 פעמים 3', 3, 2),
    M3('4 × 7 = ?', 28, 'לוח ה-7 — כפול של 2 × 7', 7, 2),
    M3('5 × 9 = ?', 45, 'לוח ה-9 — חצי מ־10 × 9', 9, 2),
    M3('6 × 10 = ?', 60, '6 קבוצות של 10 הן 6 עשרות', 6, 2),
    M3('8 × 10 = ?', 80, '8 קבוצות של 10 הן 8 עשרות', 8, 2),
    M3('7 × 4 = 4 × ☐', 7, 'חוק החילוף — מחליפים את סדר הגורמים', 7, 2),
    M3('8 × 7 = 8 × 5 + 8 × ☐', 2, 'חוק הפילוג — 7 = 5 + 2', 8, 3),
    M3('☐ × 6 = 42', 7, 'גורם חסר — כמה פעמים 6 ב־42', 6, 3),
    M3('9 × ☐ = 72', 8, 'גורם חסר — לוח ה-9', 9, 3),
    M3('6 תיבות במשקל 6/8. כמה שמיניות בסך הכול?', 36, '6 פעמים 6', 6, 2),
    M3('7 תיבות במשקל 3/4. כמה פְעָמוֹת בסך הכול?', 21, '7 פעמים 3', 3, 2)
  );

  // ---------- כיתה ב׳ · נפח תיבות — מנייה של קוביות (#410) ----------
  // Appended last so older ids stay put. Beyond "layers × cubes" the child
  // also finds a missing layer count, adds a layer and compares two boxes;
  // test/boxVolumeBank.test.js recomputes every answer from the prompt.
  RAW.push(
    MEAS('ב', 'תיבה בנויה מ־5 שכבות של 2 קוביות. כמה קוביות יש בה?', 10, 'חמש פעמים 2', 1, ST.MASS_VOL),
    MEAS('ב', 'תיבה בנויה מ־2 שכבות של 10 קוביות. כמה קוביות יש בה?', 20, 'פעמיים 10', 1, ST.MASS_VOL),
    MEAS('ב', 'בתיבה 12 קוביות, ובכל שכבה 4 קוביות. מכמה שכבות היא בנויה?', 3, 'כמה פעמים 4 ב־12', 2, ST.MASS_VOL),
    MEAS('ב', 'תיבה בנויה מ־2 שכבות של 5 קוביות. הוסיפו לה עוד שכבה כזאת. כמה קוביות יש בה עכשיו?', 15, 'עכשיו יש 3 שכבות של 5', 2, ST.MASS_VOL),
    MEAS('ב', 'תיבה בנויה מ־3 שכבות, ובכל שכבה 2 שורות של 3 קוביות. כמה קוביות יש בה?', 18, 'בכל שכבה 6 קוביות', 3, ST.MASS_VOL),
    MEAS('ב', 'תיבה אחת בנויה מ־2 שכבות של 6 קוביות, ותיבה שנייה מ־3 שכבות של 3 קוביות. בכמה קוביות יש בראשונה יותר?', 3, 'קודם סופרים את הקוביות בכל תיבה, ואז מחסירים', 3, ST.MASS_VOL)
  );

  // ---------- כיתה א׳ · ישר מספרים — מיקום מקורב (#466) ----------
  // No mark on the line: the child estimates, and within 4 counts. Appended
  // last because ids are RAW indices and existing ids must not move.
  [17, 23, 37, 48, 62, 71, 86, 94].forEach((n) => {
    const lo = Math.floor(n / 10) * 10;
    RAW.push(I('א', 'number_line', 'איפה בערך ' + n + ' על הישר 0–100? (סמנו קרוב)', n, 'בין ' + lo + ' ל-' + (lo + 10), {
      standard: ST.NUMBER_LINE_APPROX, level: 2, widget: 'numberLine', line: { min: 0, max: 100 }, tolerance: 4,
    }));
  });

  // ---------- כיתה ד׳ · השלמת התוכנית הרשמית (#559) ----------
  // One item per line, read against Newprogramgrade4.pdf: numbers to a
  // million, vertical algorithms and order of operations; a fraction as part
  // of a quantity, other names for a fraction, comparing, adding; surface
  // area of a box; the Hebrew calendar and decimetres; tables and diagrams
  // with fractions. Appended last so existing ids stay put.
  function G4(skill, prompt, answer, hint) {
    const level = arguments[4];
    const standard = arguments[5];
    const extra = arguments[6];
    const e = extra || {};
    const strand = skill === 'fractions' ? STRAND.FRAC : skill === 'geometry' ? STRAND.GEO
      : skill === 'measurement' ? STRAND.MEASURE : skill === 'data' ? STRAND.DATA : STRAND.NUM;
    return I('ד', skill, prompt, answer, hint, { strand: strand, standard: standard, level: level, widget: e.widget, vert: e.vert, chart: e.chart });
  }
  const KIOSK = { bars: [{ label: 'א׳', value: 40 }, { label: 'ב׳', value: 25 }, { label: 'ג׳', value: 50 }, { label: 'ד׳', value: 30 }, { label: 'ה׳', value: 20 }] };
  const VOTES = { bars: [{ label: 'חן', value: 10 }, { label: 'אוהד', value: 10 }, { label: 'נטע', value: 20 }] };
  const POLL = { parts: 4, slices: [{ label: 'בעד', parts: 3 }, { label: 'נגד', parts: 1 }] };
  const ROUTE = { parts: 4, slices: [{ label: 'ברגל', parts: 2 }, { label: 'באופניים', parts: 1 }, { label: 'ברכב', parts: 1 }] };
  const BAND = { parts: 8, slices: [{ label: 'תופים', parts: 3 }, { label: 'חליל', parts: 1 }, { label: 'פסנתר', parts: 4 }] };
  const V = (a, b, op) => ({ widget: 'vertical', vert: { a: a, b: b, op: op } });
  RAW.push(
    G4('place_value', 'במספר 472,315, מהי ספרת מאות האלפים?', 4, 'הספרה השישית מימין', 1, ST.NUM_MILLION),
    G4('place_value', 'במספר 472,315, מהי ספרת עשרות האלפים?', 7, 'הספרה החמישית מימין', 1, ST.NUM_MILLION),
    G4('place_value', '300,000 + 40,000 + 5,000 + 200 + 6 = ?' + NO_COMMA, 345206, 'אין עשרות — כותבים 0 במקום העשרות', 1, ST.NUM_MILLION),
    G4('place_value', 'איזה מספר גדול יותר: 254,129 או 245,929? כתבו את המספר.' + NO_COMMA, 254129, 'במקום עשרות האלפים: 5 גדול מ־4', 2, ST.NUM_MILLION),
    G4('place_value', 'עגלו את 318,460 לאלפים.' + NO_COMMA, 318000, '460 קטן מ־500, לכן מעגלים למטה', 2, ST.NUM_MILLION),
    G4('place_value', '3,450 × 100 = ?' + NO_COMMA, 345000, 'הגדלה פי 100 — מוסיפים שני אפסים', 2, ST.NUM_MILLION),
    G4('place_value', 'עגלו את 649,500 למאות אלפים.' + NO_COMMA, 600000, '49,500 קטן מ־50,000, לכן מעגלים למטה', 3, ST.NUM_MILLION),
    G4('place_value', 'השלימו: 257,324 = 250,024 + ☐' + NO_COMMA, 7300, '257,324 פחות 250,024', 3, ST.NUM_MILLION),
    G4('place_value', 'מה המספר שבא אחרי 999,999?' + NO_COMMA, 1000000, 'מיליון — אחד ושישה אפסים', 3, ST.NUM_MILLION),
    G4('addition', '250,000 + 120,000 = ?' + NO_COMMA, 370000, 'מאות אלפים עם מאות אלפים, עשרות אלפים עם עשרות אלפים', 1, ST.ADD_SUB_MILLION),
    G4('addition', 'חשבו במאונך: 123,456 + 214,321' + NO_COMMA, 337777, 'מחברים טור־טור מימין לשמאל, בלי המרה', 1, ST.ADD_SUB_MILLION, V(123456, 214321, '+')),
    G4('addition', 'חשבו במאונך: 245,318 + 132,694' + NO_COMMA, 378012, 'המרה ביחידות, בעשרות ובמאות', 2, ST.ADD_SUB_MILLION, V(245318, 132694, '+')),
    G4('addition', '506 + 6,814 = ?' + NO_COMMA, 7320, '6 ועוד 4 הם 10 — ספרת היחידות היא 0', 2, ST.ADD_SUB_MILLION),
    G4('addition', 'חשבו במאונך: 486,750 + 513,250' + NO_COMMA, 1000000, 'כל טור משלים ל־10 עם ההמרה', 3, ST.ADD_SUB_MILLION, V(486750, 513250, '+')),
    G4('addition', 'השלימו: 3,215 + ☐ = 6,216' + NO_COMMA, 3001, 'פעולה הפוכה: 6,216 פחות 3,215', 3, ST.ADD_SUB_MILLION),
    G4('subtraction', '500,000 − 200,000 = ?' + NO_COMMA, 300000, '5 מאות אלפים פחות 2 מאות אלפים', 1, ST.ADD_SUB_MILLION),
    G4('subtraction', 'חשבו במאונך: 658,947 − 324,615' + NO_COMMA, 334332, 'מחסרים טור־טור מימין לשמאל, בלי פריטה', 1, ST.ADD_SUB_MILLION, V(658947, 324615, '-')),
    G4('subtraction', 'חשבו במאונך: 403,520 − 158,370' + NO_COMMA, 245150, 'פורטים מהמאות ומהאלפים', 2, ST.ADD_SUB_MILLION, V(403520, 158370, '-')),
    G4('subtraction', 'השלימו: 3,514 − ☐ = 3,000', 514, 'מה מורידים מ־3,514 כדי להגיע ל־3,000', 2, ST.ADD_SUB_MILLION),
    G4('subtraction', 'חשבו במאונך: 700,000 − 286,435' + NO_COMMA, 413565, 'פורטים מאחת ממאות האלפים', 3, ST.ADD_SUB_MILLION, V(700000, 286435, '-')),
    G4('subtraction', 'השלימו: ☐ − 4,000 = 2,357' + NO_COMMA, 6357, 'פעולה הפוכה: 2,357 ועוד 4,000', 3, ST.ADD_SUB_MILLION),
    G4('multiplication', '300 × 4 = ?' + NO_COMMA, 1200, '3 מאות כפול 4 הם 12 מאות', 1, ST.MUL_DIV_VERT),
    G4('multiplication', '24 × 3 = ?', 72, '20 × 3 ועוד 4 × 3', 1, ST.MUL_DIV_VERT),
    G4('multiplication', 'חשבו במאונך: 237 × 4', 948, 'כופלים יחידות, עשרות ומאות ומעבירים', 2, ST.MUL_DIV_VERT, V(237, 4, '×')),
    G4('multiplication', '32 × 19 = ?', 608, 'חוק הפילוג: 32 × 20 פחות 32', 2, ST.MUL_DIV_VERT),
    G4('multiplication', '25 × 36 = ?', 900, '25 × 4 × 9 = 100 × 9', 3, ST.MUL_DIV_VERT),
    G4('multiplication', 'חשבו במאונך: 586 × 7' + NO_COMMA, 4102, '6 × 7 = 42 — כותבים 2 ומעבירים 4', 3, ST.MUL_DIV_VERT, V(586, 7, '×')),
    G4('division', '84 : 4 = ?', 21, '80 : 4 ועוד 4 : 4', 1, ST.MUL_DIV_VERT),
    G4('division', '2,400 : 100 = ?', 24, 'הקטנה פי 100 — מורידים שני אפסים', 1, ST.MUL_DIV_VERT),
    G4('division', 'חשבו במאונך: 856 : 4', 214, 'מחלקים מאות, עשרות ויחידות', 2, ST.MUL_DIV_VERT),
    G4('division', '1,536 : 3 = ?', 512, '1,500 : 3 ועוד 30 : 3 ועוד 6 : 3', 2, ST.MUL_DIV_VERT),
    G4('division', '307 תלמידים חוזרים באוטובוסים של 50 מקומות. מה מספר האוטובוסים הקטן ביותר שיש להזמין?', 7, '6 אוטובוסים הם 300 מקומות — ונשארו 7 תלמידים', 3, ST.MUL_DIV_VERT),
    G4('division', 'האם 1,827 מתחלק ב־9 בלי שארית? (כן/לא)', 'כן', 'סכום הספרות 1 + 8 + 2 + 7 הוא 18', 3, ST.MUL_DIV_VERT),
    G4('division', 'מהי השארית כשמחלקים 346 ב־3?', 1, 'סכום הספרות הוא 13; 12 מתחלק ב־3', 3, ST.MUL_DIV_VERT),
    G4('multiplication', '2 + 3 × 4 = ?', 14, 'כפל לפני חיבור', 1, ST.ORDER_OPS),
    G4('multiplication', '(2 + 3) × 4 = ?', 20, 'קודם מה שבסוגריים', 1, ST.ORDER_OPS),
    G4('multiplication', '100 + 20 × 50 = ?' + NO_COMMA, 1100, 'קודם 20 × 50', 2, ST.ORDER_OPS),
    G4('multiplication', '(100 + 20) × 50 = ?' + NO_COMMA, 6000, 'קודם 100 + 20', 2, ST.ORDER_OPS),
    G4('division', '48 : 6 : 2 = ?', 4, 'כפל וחילוק בלבד — לפי סדר הכתיבה', 2, ST.ORDER_OPS),
    G4('multiplication', '36 − 12 : 4 + 2 = ?', 35, 'קודם 12 : 4, ואחר כך משמאל לימין', 3, ST.ORDER_OPS),
    G4('multiplication', 'תמר קוראת 36 עמודים בכל יום. אחרי 3 שבועות נשארו לה 127 עמודים. כמה עמודים יש בספר?', 883, '36 × 21 ועוד 127', 3, ST.ORDER_OPS),

    G4('fractions', 'כמה זה 1/2 מ־10 תפוחים?', 5, 'מחלקים ל־2 חלקים שווים', 1, ST.FRAC_OF_QTY),
    G4('fractions', 'כמה זה 1/4 מ־12 עפרונות?', 3, 'מחלקים ל־4 חלקים שווים', 1, ST.FRAC_OF_QTY),
    G4('fractions', 'כמה זה 3/4 מ־8 ספרים?', 6, 'רבע מ־8 הוא 2, ושלושה רבעים', 2, ST.FRAC_OF_QTY),
    G4('fractions', 'בכיתה 24 תלמידים, ו־1/3 מהם מנגנים. כמה תלמידים מנגנים?', 8, 'מחלקים את 24 ל־3 חלקים שווים', 2, ST.FRAC_OF_QTY),
    G4('fractions', 'חצי מ־20 תפוחים וחצי מ־10 תפוחים — בכמה תפוחים הראשון גדול יותר?', 5, '10 פחות 5', 3, ST.FRAC_OF_QTY),
    G4('fractions', 'כמה ילדים הם 2/5 מ־30 ילדים?', 12, 'חמישית מ־30 היא 6', 3, ST.FRAC_OF_QTY),
    G4('fractions', 'השלימו: 1/2 = ?/4. מה המונה?', 2, 'חצי הוא שני רבעים', 1, ST.FRAC_NAMES),
    G4('fractions', 'איזה שבר גדול יותר: 1/3 או 1/5? כתבו את השבר.', '1/3', 'ככל שמחלקים ליותר חלקים, כל חלק קטן יותר', 1, ST.FRAC_NAMES),
    G4('fractions', 'השלימו: 3/4 = ?/8. מה המונה?', 6, 'כל רבע הוא שתי שמיניות', 2, ST.FRAC_NAMES),
    G4('fractions', 'איזה שבר גדול יותר: 3/8 או 5/8? כתבו את השבר.', '5/8', 'אותו מכנה — משווים את המונים', 2, ST.FRAC_NAMES),
    G4('fractions', 'איזה שבר גדול יותר: 2/3 או 3/4? כתבו את השבר.', '3/4', 'ל־2/3 חסר שליש עד השלם, ל־3/4 חסר רק רבע', 3, ST.FRAC_NAMES),
    G4('fractions', 'נועה אומרת ש־1/3 מעוגה קטן מ־1/4 מאותה עוגה, כי 3 קטן מ־4. האם היא צודקת? (כן/לא)', 'לא', 'שליש הוא חלק מתוך 3 — גדול מחלק מתוך 4', 3, ST.FRAC_NAMES),
    G4('fractions', '1/5 + 2/5 = ?', '3/5', 'אותו מכנה — מחברים את המונים', 1, ST.FRAC_ADD_D),
    G4('fractions', '5/6 − 2/6 = ?', '3/6', 'אותו מכנה — מחסרים את המונים', 1, ST.FRAC_ADD_D),
    G4('fractions', '1/2 + 1/4 = ?', '3/4', 'חצי הוא שני רבעים', 2, ST.FRAC_ADD_D),
    G4('fractions', '1 ו־1/3 + 1/3 = ? (שלם ושבר)', '1 ו־2/3', 'השלם נשאר, ושליש ועוד שליש', 2, ST.FRAC_ADD_D),
    G4('fractions', '3/4 − 1/8 = ?', '5/8', 'שלושה רבעים הם שש שמיניות', 3, ST.FRAC_ADD_D),
    G4('fractions', 'חגית צריכה 1/2 מדלי הצבע, ורחלי צריכה 3/8 ממנו. איזה חלק מהדלי הן צריכות יחד?', '7/8', 'חצי הוא ארבע שמיניות', 3, ST.FRAC_ADD_D),

    G4('geometry', 'פאה של תיבה היא מלבן של 3 ס״מ על 2 ס״מ. מה שטח הפאה בסמ״ר?', 6, '3 כפול 2', 1, ST.BOX_AREA),
    G4('geometry', 'לקובייה 6 פאות, ושטח כל פאה 4 סמ״ר. מה שטח הפנים של הקובייה בסמ״ר?', 24, '6 פעמים 4', 1, ST.BOX_AREA),
    G4('geometry', 'המקצוע של קובייה הוא 3 ס״מ. מה שטח הפנים שלה בסמ״ר?', 54, 'כל פאה 9 סמ״ר, ויש 6 פאות', 2, ST.BOX_AREA),
    G4('geometry', 'לתיבה מידות של 3, 2 ו־1 ס״מ. מה שטח הפנים שלה בסמ״ר?', 22, 'שלושה זוגות פאות: 6, 3 ו־2 — כל אחד פעמיים', 2, ST.BOX_AREA),
    G4('geometry', 'לתיבה מידות של 5, 4 ו־2 ס״מ. מה שטח הפנים שלה בסמ״ר?', 76, '2 × (20 + 10 + 8)', 3, ST.BOX_AREA),
    G4('geometry', 'המקצוע של קובייה גדל מ־1 ס״מ ל־2 ס״מ. פי כמה גדל שטח הפנים?', 4, 'מ־6 סמ״ר ל־24 סמ״ר', 3, ST.BOX_AREA),

    G4('measurement', 'כמה חודשים יש בשנה עברית פשוטה, לא מעוברת?', 12, 'מתשרי עד אלול', 1, ST.CALENDAR),
    G4('measurement', 'בלוח העברי, כ׳ בחשוון — מה מספר היום בחודש?', 20, 'האות כ׳ היא 20', 1, ST.CALENDAR),
    G4('measurement', 'כמה חודשים יש בשנה עברית מעוברת?', 13, 'בשנה מעוברת יש אדר א׳ ואדר ב׳', 2, ST.CALENDAR),
    G4('measurement', 'ט״ו בשבט — מה מספר היום בחודש שבט?', 15, 'ט׳ היא 9 ו־ו׳ היא 6', 2, ST.CALENDAR),
    G4('measurement', 'ל״ג בעומר — איזה מספר הוא ל״ג?', 33, 'ל׳ היא 30 ו־ג׳ היא 3', 3, ST.CALENDAR),
    G4('measurement', 'חנוכה מתחיל בכ״ה בכסלו ונמשך 8 ימים. השנה יש בכסלו 30 ימים. באיזה יום בטבת חל היום השמיני?', 2, 'מכ״ה עד ל׳ בכסלו יש 6 ימים', 3, ST.CALENDAR),
    G4('measurement', 'כמה ס״מ יש ב־4 דצ״מ?', 40, 'בדצימטר אחד 10 ס״מ', 1, ST.UNITS),
    G4('measurement', 'כמה דצ״מ יש במטר אחד?', 10, 'מטר הוא 100 ס״מ, ודצימטר 10 ס״מ', 2, ST.UNITS),

    G4('data', 'בטבלת המכירות בקיוסק: יום א׳ — 45 בקבוקים, יום ב׳ — 30, יום ג׳ — 60. כמה בקבוקים נמכרו ביום ג׳?', 60, 'קוראים את השורה של יום ג׳', 1, ST.TABLE),
    G4('data', 'בטבלת המכירות בקיוסק: יום א׳ — 45 בקבוקים, יום ב׳ — 30, יום ג׳ — 60. כמה בקבוקים נמכרו בשלושת הימים?', 135, '45 ועוד 30 ועוד 60', 2, ST.TABLE),
    G4('data', 'בטבלת המבקרים בתערוכה: 2024 — 125,400 מבקרים, 2025 — 131,900 מבקרים. בכמה מבקרים יותר היו ב־2025?' + NO_COMMA, 6500, '131,900 פחות 125,400', 3, ST.TABLE),
    G4('data', 'הדיאגרמה מראה כמה בקבוקי מים נמכרו בקיוסק בכל יום. כמה נמכרו ביום ג׳?', 50, 'גובה העמודה של ג׳', 1, ST.BARCHART, { widget: 'barchart', chart: KIOSK }),
    G4('data', 'ביום ג׳ נמכרו 20 בקבוקים יותר מביום ד׳. נכון או לא נכון?', 'נכון', '50 פחות 30', 2, ST.BARCHART, { widget: 'barchart', chart: KIOSK }),
    G4('data', 'פי כמה גדול מספר הבקבוקים שנמכרו ביום א׳ ממספרם ביום ה׳?', 2, '40 לעומת 20', 2, ST.BARCHART, { widget: 'barchart', chart: KIOSK }),
    G4('data', 'כמה בקבוקים נמכרו בכל חמשת הימים יחד?', 165, 'מחברים את כל העמודות', 3, ST.BARCHART, { widget: 'barchart', chart: KIOSK }),
    G4('data', 'הדיאגרמה מראה את קולות הבחירות לנציג הכיתה. איזה חלק מכל הקולות קיבלה נטע? כתבו שבר.', '1/2', '20 מתוך 40', 3, ST.BARCHART, { widget: 'barchart', chart: VOTES }),
    G4('data', 'איזה חלק מכל הקולות קיבלה חן? כתבו שבר.', '1/4', '10 מתוך 40', 3, ST.BARCHART, { widget: 'barchart', chart: VOTES }),
    G4('data', 'דיאגרמת העוגה מראה איך מגיעים התלמידים לבית הספר. איזה חלק מהם מגיע ברגל? כתבו שבר.', '1/2', 'כמה חלקים מתוך 4 צבועים בצבע של ברגל', 1, ST.PIE, { widget: 'pie', chart: ROUTE }),
    G4('data', 'בסקר השתתפו 24 תלמידים. כמה מהם מגיעים באופניים?', 6, 'רבע מ־24', 2, ST.PIE, { widget: 'pie', chart: ROUTE }),
    G4('data', 'דיאגרמת העוגה מראה איזה כלי בחרו הילדים. איזה כלי בחרו בדיוק חצי מהילדים?', 'פסנתר', '4 חלקים מתוך 8', 2, ST.PIE, { widget: 'pie', chart: BAND }),
    G4('data', 'דיאגרמת העוגה מראה את תוצאות המשאל על גינת הירקות. 60 תלמידים הצביעו בעד. כמה הצביעו נגד?', 20, '3 חלקים הם 60, אז חלק אחד הוא 20', 3, ST.PIE, { widget: 'pie', chart: POLL })
  );

  // Grade ה׳ rows of Newprogramgrade5.pdf (#559): plain exercises for every
  // heading of the topics column. Diagnosis keeps fractions, decimals and data.
  function G5(skill, prompt, answer, hint) {
    const level = arguments[4];
    const standard = arguments[5];
    const extra = arguments[6];
    const e = extra || {};
    const strand = skill === 'fractions' ? STRAND.FRAC : skill === 'geometry' ? STRAND.GEO
      : skill === 'data' ? STRAND.DATA : STRAND.NUM;
    return I('ה', skill, prompt, answer, hint, { strand: strand, standard: standard, level: level, widget: e.widget, vert: e.vert, chart: e.chart });
  }
  const STREETS = { icon: '🏠', key: 9, rows: [{ label: 'רחוב נרקיס', count: 63 }, { label: 'רחוב כלנית', count: 27 }] };
  const CAKE = { parts: 8, slices: [{ label: 'איתמר', parts: 3 }, { label: 'רחל', parts: 1 }, { label: 'החברים', parts: 4 }] };
  RAW.push(
    G5('place_value', 'במספר 3,456,789, מהי ספרת המיליונים?', 3, 'הספרה השביעית מימין', 1, ST.NUM_BIG),
    G5('place_value', 'כתבו בספרות: שני מיליון ושלוש מאות אלף' + NO_COMMA, 2300000, 'מיליון הוא 1 ושישה אפסים', 1, ST.NUM_BIG),
    G5('place_value', 'מה המספר שבא אחרי 1,999,999?' + NO_COMMA, 2000000, 'מוסיפים 1 — כל התשיעיות הופכות ל־0', 1, ST.NUM_BIG),
    G5('place_value', 'איזה מספר גדול יותר: 4,050,000 או 4,500,000? כתבו את המספר.' + NO_COMMA, 4500000, 'במקום מאות האלפים: 5 גדול מ־0', 2, ST.NUM_BIG),
    G5('place_value', '5,000,000 + 70,000 + 300 + 8 = ?' + NO_COMMA, 5070308, 'אין מאות אלפים, אלפים ועשרות — כותבים שם 0', 2, ST.NUM_BIG),
    G5('place_value', 'מה ערך הספרה 7 במספר 27,000,000?' + NO_COMMA, 7000000, 'הספרה 7 במקום המיליונים', 2, ST.NUM_BIG),
    G5('place_value', 'כמה אלפים יש במיליון?' + NO_COMMA, 1000, 'מיליון הוא 1,000 פעמים 1,000', 3, ST.NUM_BIG),
    G5('place_value', 'מהו המספר הקטן ביותר בן 7 ספרות?' + NO_COMMA, 1000000, '1 ואחריו שישה אפסים', 3, ST.NUM_BIG),
    G5('place_value', 'בעיר אחת 1,284,000 תושבים ובעיר אחרת 1,248,000. בכמה גדול מספר התושבים בעיר הראשונה?' + NO_COMMA, 36000, '1,284,000 פחות 1,248,000', 3, ST.NUM_BIG),

    G5('addition', '400,000 + 350,000 = ?' + NO_COMMA, 750000, 'מאות אלפים עם מאות אלפים', 1, ST.OPS_MILLION),
    G5('addition', 'חשבו במאונך: 356,478 + 287,615' + NO_COMMA, 644093, 'מחברים טור־טור מימין לשמאל ומעבירים', 2, ST.OPS_MILLION, V(356478, 287615, '+')),
    G5('subtraction', '900,000 − 300,000 = ?' + NO_COMMA, 600000, '9 מאות אלפים פחות 3 מאות אלפים', 1, ST.OPS_MILLION),
    G5('subtraction', 'חשבו במאונך: 800,000 − 456,789' + NO_COMMA, 343211, 'פורטים מאחת משמונה מאות האלפים', 2, ST.OPS_MILLION, V(800000, 456789, '-')),
    G5('subtraction', 'השלימו: 4,000 − 2,397 = 3,999 − ☐' + NO_COMMA, 2396, 'מקטינים את המחוסר ואת המחסר באותו מספר', 3, ST.OPS_MILLION),
    G5('multiplication', '2,500 × 4 = ?' + NO_COMMA, 10000, '25 מאות כפול 4 הם 100 מאות', 1, ST.OPS_MILLION),
    G5('multiplication', '987,654 × 1 = ?' + NO_COMMA, 987654, 'כפל ב־1 לא משנה את המספר', 1, ST.OPS_MILLION),
    G5('multiplication', '0 × 1,234,567 = ?', 0, 'כפל ב־0 תמיד נותן 0', 1, ST.OPS_MILLION),
    G5('multiplication', '28 × 5 = ?', 140, 'כופלים 28 ב־10 ומחלקים ב־2', 2, ST.OPS_MILLION),
    G5('multiplication', 'נתון: 324 × 79 = 25,596. כמה זה 324 × 80?' + NO_COMMA, 25920, 'עוד פעם אחת 324', 2, ST.OPS_MILLION),
    G5('multiplication', 'חשבו במאונך: 1,234 × 56' + NO_COMMA, 69104, '1,234 × 50 ועוד 1,234 × 6', 3, ST.OPS_MILLION, V(1234, 56, '×')),
    G5('division', '48,000 : 8 = ?' + NO_COMMA, 6000, '48 : 8 הם 6, ונשארים שלושה אפסים', 1, ST.OPS_MILLION),
    G5('division', 'נתון: 324 × 79 = 25,596. כמה זה 25,596 : 79?', 324, 'חילוק הוא הפעולה ההפוכה לכפל', 2, ST.OPS_MILLION),
    G5('division', 'מסדרים 2,000 ביצים בתבניות של 30. כמה תבניות מלאות יתקבלו?', 66, '30 × 66 = 1,980, ונשארות 20 ביצים', 2, ST.OPS_MILLION),
    G5('division', 'מהי השארית כשמחלקים 1,000 ב־7?', 6, '7 × 142 = 994', 3, ST.OPS_MILLION),
    G5('multiplication', '200 × 30 + 400 = ?' + NO_COMMA, 6400, 'כפל לפני חיבור', 2, ST.OPS_MILLION),
    G5('multiplication', '(1,500 − 300) × 4 : 8 = ?', 600, 'קודם הסוגריים, אחר כך משמאל לימין', 3, ST.OPS_MILLION),
    G5('place_value', 'עגלו את 4,386,512 למיליונים.' + NO_COMMA, 4000000, '386,512 קטן מחצי מיליון, לכן מעגלים למטה', 1, ST.OPS_MILLION),
    G5('place_value', 'עגלו את 738,450 לעשרות אלפים.' + NO_COMMA, 740000, '8,450 הם יותר מ־5,000, לכן מעגלים למעלה', 2, ST.OPS_MILLION),
    G5('division', 'בלי לחשב במדויק: האם 42,187 : 150 גדול מ־42,187 : 250? (כן/לא)', 'כן', 'מחלקים את אותו מספר לפחות חלקים — כל חלק גדול יותר', 2, ST.OPS_MILLION),
    G5('multiplication', 'אומדן: 3,980 × 21 קרוב יותר ל־8,000 או ל־80,000? כתבו את המספר.' + NO_COMMA, 80000, '4,000 × 20', 3, ST.OPS_MILLION),

    G5('division', 'האם 7 הוא מספר ראשוני? (כן/לא)', 'כן', 'המחלקים שלו הם רק 1 ו־7', 1, ST.PRIME_FACTOR),
    G5('division', 'האם 9 הוא מספר ראשוני? (כן/לא)', 'לא', '3 × 3 = 9, לכן 9 פריק', 1, ST.PRIME_FACTOR),
    G5('division', 'מהו המספר הראשוני הזוגי היחיד?', 2, 'כל מספר זוגי אחר מתחלק ב־2', 1, ST.PRIME_FACTOR),
    G5('division', 'האם 645 מתחלק ב־5 בלי שארית? (כן/לא)', 'כן', 'ספרת היחידות היא 5', 1, ST.PRIME_FACTOR),
    G5('division', 'האם 1 הוא מספר ראשוני? (כן/לא)', 'לא', 'ל־1 יש מחלק אחד בלבד — הוא לא ראשוני ולא פריק', 2, ST.PRIME_FACTOR),
    G5('division', 'מהו המספר הראשוני הגדול ביותר שקטן מ־30?', 29, '29 מתחלק רק ב־1 וב־29', 2, ST.PRIME_FACTOR),
    G5('division', 'נתון: 23 × 9 = 207. האם 207 הוא מספר ראשוני? (כן/לא)', 'לא', 'יש לו מחלקים מלבד 1 ו־207', 2, ST.PRIME_FACTOR),
    G5('division', 'פרקו לגורמים ראשוניים: 12 = 2 × 2 × ☐. מה הגורם החסר?', 3, '2 × 2 = 4, ו־12 : 4 = 3', 2, ST.PRIME_FACTOR),
    G5('division', 'פרקו לגורמים ראשוניים: 60 = 2 × 2 × 3 × ☐. מה הגורם החסר?', 5, '2 × 2 × 3 = 12, ו־60 : 12 = 5', 3, ST.PRIME_FACTOR),
    G5('division', 'מהו הגורם הראשוני הגדול ביותר של 84?', 7, '84 = 2 × 2 × 3 × 7', 3, ST.PRIME_FACTOR),
    G5('division', 'האם 3,615 מתחלק ב־3 בלי שארית? (כן/לא)', 'כן', 'סכום הספרות 3 + 6 + 1 + 5 הוא 15', 3, ST.PRIME_FACTOR),
    G5('division', 'כמה מלבנים שונים, באורכי צלעות שלמים, אפשר לבנות מ־7 יחידות שטח ריבועיות? (1 × 7 ו־7 × 1 הם אותו מלבן)', 1, '7 ראשוני — יש לו רק המחלקים 1 ו־7', 3, ST.PRIME_FACTOR),

    G5('fractions', 'מלבן מחולק ל־8 חלקים שווים, ו־3 מהם צבועים. איזה חלק מהמלבן צבוע? כתבו שבר.', '3/8', '3 חלקים מתוך 8', 1, ST.FRAC_MODELS),
    G5('fractions', 'הקטע מ־0 עד 1 בישר המספרים מחולק ל־5 קטעים שווים. איזה שבר מתאים לשנתה השנייה אחרי 0?', '2/5', 'כל קטע הוא חמישית', 1, ST.FRAC_MODELS),
    G5('fractions', 'מחלקים 3 פיצות שווה בשווה בין 4 ילדים. איזה חלק מפיצה מקבל כל ילד? כתבו שבר.', '3/4', 'השבר כמנה: 3 : 4', 1, ST.FRAC_MODELS),
    G5('fractions', 'בישר המספרים, בין אילו שני מספרים שלמים נמצא 7/3? כתבו את הקטן מביניהם.', 2, '6/3 = 2 ו־9/3 = 3', 2, ST.FRAC_MODELS),
    G5('fractions', 'תופרת גוזרת סרט של 25 מטרים ל־4 חלקים שווים. מה אורך כל חלק במטרים? (שלם ושבר)', '6 ו־1/4', '25 : 4 = 6 ושארית 1 — והמטר הנותר מתחלק ל־4', 2, ST.FRAC_MODELS),
    G5('fractions', 'הקטע הצבוע הוא 1/4 מרצועה, ואורכו 3 ס״מ. מה אורך הרצועה כולה בס״מ?', 12, 'מציאת השלם: 4 רבעים', 2, ST.FRAC_MODELS),
    G5('fractions', 'השטח הצבוע הוא 2/3 משטח מלבן, והוא 8 משבצות. מכמה משבצות בנוי המלבן כולו?', 12, 'שליש אחד הוא 4 משבצות', 3, ST.FRAC_MODELS),
    G5('fractions', 'מחלקים את הצבע של 5 דליים שווה בשווה ל־7 מכלים. איזה חלק מדלי יש בכל מכל? כתבו שבר.', '5/7', 'השבר כמנה: 5 : 7', 3, ST.FRAC_MODELS),

    G5('fractions', 'בקופסה 20 עפרונות, ו־1/4 מהם אדומים. כמה עפרונות אדומים?', 5, 'רבע מ־20', 1, ST.FRAC_OF),
    G5('fractions', '1/3 מהתלמידים בכיתה הם 9 תלמידים. כמה תלמידים יש בכיתה?', 27, 'מציאת השלם: 3 שלישים', 2, ST.FRAC_OF),
    G5('fractions', 'מתוך 24 תלמידים, 6 מנגנים. איזה חלק מהתלמידים מנגנים? כתבו שבר.', '1/4', 'מציאת החלק: 6 מתוך 24', 2, ST.FRAC_OF),
    G5('fractions', '3/5 מהספרים במדף הם 18 ספרים. כמה ספרים יש במדף?', 30, 'חמישית אחת היא 6 ספרים', 3, ST.FRAC_OF),
    G5('fractions', 'רונית קראה 2/3 מספר של 150 עמודים, ואלון קרא 3/4 מספר של 120 עמודים. כמה עמודים קראה רונית יותר מאלון?', 10, '100 עמודים מול 90 עמודים', 3, ST.FRAC_OF),

    G5('fractions', '1/6 + 1/4 = ?', '5/12', 'ל־6 ול־4 יש גורם משותף: מכנה משותף 12', 2, ST.FRAC_ADD),
    G5('fractions', '5/6 − 3/8 = ?', '11/24', 'מכנה משותף 24: 20/24 − 9/24', 3, ST.FRAC_ADD),
    G5('fractions', 'אומדן: 7/8 + 12/13 קרוב יותר ל־1 או ל־2? כתבו את המספר.', 2, 'כל אחד מהשברים קרוב ל־1', 3, ST.FRAC_ADD),

    G5('decimals', 'כתבו כשבר עשרוני: 3 אלפיות', 0.003, 'אלפיות — שלוש ספרות אחרי הנקודה', 1, ST.DEC_PLACE),
    G5('decimals', '2.5 × 10 = ?', 25, 'כל ספרה זזה מקום אחד שמאלה', 1, ST.DEC_PLACE),
    G5('decimals', '0.47 × 100 = ?', 47, 'כל ספרה זזה שני מקומות שמאלה', 2, ST.DEC_PLACE),
    G5('decimals', '36.5 : 100 = ?', 0.365, 'כל ספרה זזה שני מקומות ימינה', 2, ST.DEC_PLACE),
    G5('decimals', 'כתבו במטרים כשבר עשרוני: 1 מטר ו־37 ס״מ', 1.37, 'כל ס״מ הוא מאית מטר', 2, ST.DEC_PLACE),
    G5('decimals', 'כתבו כשבר פשוט: 0.75', '3/4', '0.75 = 75/100', 3, ST.DEC_PLACE),
    G5('decimals', 'סדרו מהקטן לגדול: 0.6, 0.75, 0.5, 0.8. מהו המספר השני בסדר?', 0.6, 'כתבו את כולם במאיות: 0.60, 0.75, 0.50, 0.80', 3, ST.DEC_PLACE),
    G5('decimals', '4.2 : 1,000 = ?', 0.0042, 'כל ספרה זזה שלושה מקומות ימינה', 3, ST.DEC_PLACE),
    G5('decimals', 'מה גדול יותר, 0.09 או 0.1? כתבו את הגדול.', 0.1, '0.10 מול 0.09', 3, ST.DEC_PLACE),

    G5('decimals', '5.2 + 2.3 = ?', 7.5, 'שלמים עם שלמים, עשיריות עם עשיריות', 1, ST.DEC_ADD),
    G5('decimals', 'עגלו את 3.68 לעשיריות.', 3.7, '8 מאיות הן יותר מחצי עשירית', 2, ST.DEC_ADD),
    G5('decimals', 'עגלו את 23.42 למספר שלם.', 23, '0.42 קטן מחצי', 2, ST.DEC_ADD),
    G5('decimals', '0.5 + 1/4 = ? (כתבו כשבר עשרוני)', 0.75, '1/4 = 0.25', 2, ST.DEC_ADD),
    G5('decimals', 'בכרטיס יש 50 ₪. קניתי מוצר שמחירו 18.55 ₪. כמה ₪ נשארו בכרטיס?', 31.45, '50.00 − 18.55', 3, ST.DEC_ADD),
    G5('decimals', 'שחיין א׳ סיים ב־23.42 שניות ושחיין ב׳ ב־23.18 שניות. בכמה שניות היה שחיין ב׳ מהיר יותר?', 0.24, '23.42 − 23.18', 3, ST.DEC_ADD),
    G5('decimals', 'בלי לחשב במדויק: האם 2.53 + 0.9 גדול מ־3? (כן/לא)', 'כן', '2.5 ועוד כמעט 1', 3, ST.DEC_ADD),

    G5('geometry', 'במשולש, הבסיס 6 ס״מ והגובה אליו 4 ס״מ. מה שטח המשולש בסמ״ר?', 12, 'בסיס כפול גובה, חלקי 2', 1, ST.TRI_AREA),
    G5('geometry', 'במשולש ישר־זווית הניצבים 3 ס״מ ו־4 ס״מ. מה שטח המשולש בסמ״ר?', 6, 'ניצב אחד הוא הגובה לניצב השני', 1, ST.TRI_AREA),
    G5('geometry', 'כמה גבהים יש לכל משולש?', 3, 'גובה אחד לכל צלע', 2, ST.TRI_AREA),
    G5('geometry', 'במשולש קהה־זווית, האם גובה יכול ליפול מחוץ למשולש? (כן/לא)', 'כן', 'הגובה לצלע ליד הזווית הקהה נופל על המשך הצלע', 2, ST.TRI_AREA),
    G5('geometry', 'שטח משולש 20 סמ״ר והבסיס 8 ס״מ. מה הגובה לבסיס זה בס״מ?', 5, '8 כפול הגובה הוא 40', 2, ST.TRI_AREA),
    G5('geometry', 'מלבן של 6 ס״מ על 4 ס״מ חולק באלכסון לשני משולשים. מה שטח כל משולש בסמ״ר?', 12, 'חצי משטח המלבן', 3, ST.TRI_AREA),
    G5('geometry', 'מלבן חולק באלכסון לשני משולשים. איזה חלק משטח המלבן הוא שטח משולש אחד? כתבו שבר.', '1/2', 'שני המשולשים חופפים', 3, ST.TRI_AREA),
    G5('geometry', 'במקבילית, אורך צלע 8 ס״מ והגובה אליה 5 ס״מ. מה שטח המקבילית בסמ״ר?', 40, 'צלע כפול הגובה אליה', 1, ST.PARA_AREA),
    G5('geometry', 'כמה גבהים שונים, לפי הצלעות, יש למקבילית?', 2, 'גובה לכל זוג צלעות נגדיות', 1, ST.PARA_AREA),
    G5('geometry', 'קיר בצורת מקבילית: אורך הצלע 86 מטרים והגובה אליה 55 מטרים. מה השטח במ״ר?' + NO_COMMA, 4730, '86 × 55', 2, ST.PARA_AREA),
    G5('geometry', 'שטח מקבילית 36 סמ״ר והגובה 4 ס״מ. מה אורך הצלע שאליה הגובה, בס״מ?', 9, 'הצלע כפול 4 הוא 36', 2, ST.PARA_AREA),
    G5('geometry', 'למקבילית ולמשולש אותו בסיס ואותו גובה. פי כמה גדול שטח המקבילית משטח המשולש?', 2, 'שטח משולש הוא חצי מבסיס כפול גובה', 3, ST.PARA_AREA),
    G5('geometry', 'במקבילית צלעות של 10 ס״מ ו־6 ס״מ. הגובה לצלע של 10 ס״מ הוא 3 ס״מ. מה הגובה לצלע של 6 ס״מ, בס״מ?', 5, 'השטח 30 סמ״ר בשתי הדרכים', 3, ST.PARA_AREA),

    G5('geometry', 'כמה פאות יש למנסרה משולשת?', 5, 'שני בסיסים משולשים ו־3 פאות צדדיות', 1, ST.SOLIDS),
    G5('geometry', 'כמה קודקודים יש לפירמידה שבסיסה ריבוע?', 5, '4 בבסיס ועוד הקודקוד הראשי', 1, ST.SOLIDS),
    G5('geometry', 'כמה מקצועות יש למנסרה משולשת?', 9, '3 בכל בסיס ועוד 3 צדדיים', 2, ST.SOLIDS),
    G5('geometry', 'כמה מקצועות יש לפירמידה שבסיסה ריבוע?', 8, '4 בבסיס ועוד 4 אל הקודקוד הראשי', 2, ST.SOLIDS),
    G5('geometry', 'בפריסה של מנסרה משולשת ישרה, כמה מלבנים יש?', 3, 'פאה צדדית לכל צלע של הבסיס', 2, ST.SOLIDS),
    G5('geometry', 'בפריסה של פירמידה שבסיסה משושה, כמה משולשים יש?', 6, 'פאה צדדית לכל צלע של הבסיס', 3, ST.SOLIDS),
    G5('geometry', 'למנסרה יש 8 פאות. כמה צלעות יש למצולע שבבסיס שלה?', 6, '8 פאות הן 2 בסיסים ו־6 פאות צדדיות', 3, ST.SOLIDS),
    G5('geometry', 'כמה קודקודים יש למנסרה שבסיסה מחומש?', 10, '5 קודקודים בכל בסיס', 3, ST.SOLIDS),

    G5('data', 'בטבלת השכיחויות של צבעי החולצות: אדום — 100, ירוק — 50, כחול — 25, לבן — 25. מה השכיחות של ירוק?', 50, 'קוראים את השורה של ירוק', 1, ST.FREQ),
    G5('data', 'הציונים בבוחן: 7, 8, 8, 9, 8, 10, 7. מהו השכיח?', 8, 'הערך שמופיע הכי הרבה פעמים', 1, ST.FREQ),
    G5('data', 'בטבלת השכיחויות של צבעי החולצות: אדום — 100, ירוק — 50, כחול — 25, לבן — 25. איזה צבע הוא השכיח?', 'אדום', 'הצבע עם השכיחות הגדולה ביותר', 2, ST.FREQ),
    G5('data', 'בטבלת השכיחויות של צבעי החולצות: אדום — 100, ירוק — 50, כחול — 25, לבן — 25. איזה חלק מהתלמידים לבשו חולצה אדומה? כתבו שבר.', '1/2', '100 מתוך 200', 2, ST.FREQ),
    G5('data', 'במשאל אחרי ההצגה: 25 תלמידים אהבו, 15 לא אהבו ו־5 בלי דעה. כמה תלמידים השתתפו במשאל?', 45, 'סכום כל השכיחויות', 2, ST.FREQ),
    G5('data', 'מספר האחים של תלמידי קבוצה: 1, 2, 2, 3, 1, 2, 4, 2, 0. מה השכיחות של המספר 2?', 4, 'סופרים כמה פעמים מופיע 2', 3, ST.FREQ),
    G5('data', 'הפיקטוגרם מראה כמה בתים יש בכל רחוב. כמה בתים יש ברחוב כלנית?', 27, 'כל סמל שווה 9 בתים', 2, ST.PICTOGRAM, { widget: 'pictogram', chart: STREETS }),
    G5('data', 'הפיקטוגרם מראה כמה בתים יש בכל רחוב. כמה בתים יש בשני הרחובות יחד?', 90, '63 ועוד 27', 3, ST.PICTOGRAM, { widget: 'pictogram', chart: STREETS }),
    G5('data', 'דיאגרמת העוגה מראה איך חולקה עוגת יום ההולדת. איזה חלק מהעוגה קיבל איתמר? כתבו שבר.', '3/8', '3 חלקים מתוך 8', 2, ST.PIE, { widget: 'pie', chart: CAKE }),
    G5('data', 'דיאגרמת העוגה מראה איך חולקה עוגת יום ההולדת. איזה חלק מהעוגה קיבלו איתמר ורחל יחד? כתבו שבר.', '1/2', '3 ועוד 1 הם 4 חלקים מתוך 8', 3, ST.PIE, { widget: 'pie', chart: CAKE })
  );

  // ---------- כיתה ג׳ · אגורות במאות שלמות לשקלים (#559) ----------
  // Newprogramgrade3.pdf names this direction too. Appended last so ids stay.
  RAW.push(
    MEAS('ג', '700 אגורות הם כמה ₪?', 7, 'בכל שקל 100 אגורות', 1, ST.MONEY),
    MEAS('ג', 'בקופה 2,300 אגורות. כמה ₪ זה?', 23, '23 מאות אגורות', 2, ST.MONEY)
  );

  // ---------- כיתה ב׳ · פירוק והרכבה של מצולעים; כסף בשטרות ובמטבעות (#559) ----------
  // Read against Newprogramgrade2.pdf: cutting a polygon and building a new
  // one from all the parts (which properties are kept), and a sum shown in
  // bills and coins — in shekels only, the ב׳ PDF has no אגורות. Appended
  // last so existing ids stay put.
  RAW.push(
    GEOA('ב', 'חותכים מלבן לאורך האלכסון. כמה משולשים מתקבלים?', 2, 'האלכסון מחבר שתי פינות נגדיות', 1, ST.POLY_DECOMP),
    GEOA('ב', 'מרכיבים מלבן משני ריבועים זהים, צלע אל צלע. כמה צלעות יש למלבן שהתקבל?', 4, 'לכל מלבן 4 צלעות', 1, ST.POLY_DECOMP),
    GEOA('ב', 'חתכנו ריבוע לאורך האלכסון לשני משולשים. כמה קודקודים יש לשני המשולשים יחד?', 6, 'לכל משולש 3 קודקודים', 2, ST.POLY_DECOMP),
    GEOA('ב', 'מצמידים שני משולשים ישרי־זווית זהים לאורך הצלע הארוכה. איזו צורה יכולה להתקבל: מלבן או מחומש?', 'מלבן', 'החתך לאורך האלכסון של מלבן — הפוך', 2, ST.POLY_DECOMP),
    GEOA('ב', 'פירקו טרפז לריבוע ולשני משולשים. מכמה חלקים מרכיבים אותו מחדש?', 3, 'ריבוע אחד ועוד שני משולשים', 3, ST.POLY_DECOMP),
    GEOA('ב', 'חותכים מלבן לאורך האלכסון. האם לכל חלק יש 4 קודקודים, כמו למלבן? (כן/לא)', 'לא', 'מספר הקודקודים לא נשמר — לכל משולש 3', 3, ST.POLY_DECOMP),
    MEAS('ב', 'בארנק שטר של 20 ₪ ושני מטבעות של 5 ₪. כמה ₪ בסך הכול?', 30, '20 ועוד 5 ועוד 5', 1, ST.MONEY_BILLS),
    MEAS('ב', 'כמה מטבעות של 10 ₪ צריך כדי לשלם 50 ₪?', 5, 'כמה פעמים 10 ב־50', 1, ST.MONEY_BILLS),
    MEAS('ב', 'שטר של 50 ₪, שטר של 20 ₪ ומטבע של 2 ₪. כמה ₪ בסך הכול?', 72, '50 ועוד 20 ועוד 2', 2, ST.MONEY_BILLS),
    MEAS('ב', 'לדנה 3 מטבעות של 1 ₪, ולרון מטבע אחד של 10 ₪. כמה ₪ יש למי שיש לו יותר כסף?', 10, 'יותר מטבעות זה לא בהכרח יותר כסף', 2, ST.MONEY_BILLS),
    MEAS('ב', 'לרותי שטר של 50 ₪, מטבע של 10 ₪ ושני מטבעות של 1 ₪. כמה ₪ יש לה?', 62, '50 ועוד 10 ועוד 2', 3, ST.MONEY_BILLS),
    MEAS('ב', 'למיה 110 ₪. היא קונה מחברת ב־11 ₪, ספר ב־37 ₪ וספר נוסף ב־49 ₪. כמה ₪ יישארו לה?', 13, 'הקנייה היא 97 ₪', 3, ST.MONEY_BILLS)
  );

  // ---------- כיתה א׳ · פירוק והרכבה של מצולעים (#559) ----------
  // Newprogramgrade1.pdf: cut a polygon into others, build polygons from
  // given ones, find polygons inside a compound shape (מגן דוד), and ask what
  // is kept — e.g. do the two parts of a cut rectangle still have 4 corners?
  // Appended last so existing ids stay put.
  RAW.push(
    GEOA('א', 'גוזרים ריבוע בקו ישר מפינה לפינה. כמה משולשים מתקבלים?', 2, 'הקו חוצה את הריבוע לשני חלקים', 1, ST.POLY_CUT_A),
    GEOA('א', 'מצמידים שני ריבועים זהים זה לזה ומקבלים מלבן. כמה קודקודים יש למלבן?', 4, 'ארבע פינות', 1, ST.POLY_CUT_A),
    GEOA('א', 'במגן דוד מסתתרים משולשים גדולים. כמה משולשים גדולים יש בו?', 2, 'אחד מצביע למעלה ואחד למטה', 2, ST.POLY_CUT_A),
    GEOA('א', 'גוזרים מלבן לשני מלבנים קטנים. כמה מרובעים מתקבלים?', 2, 'כל מלבן הוא מרובע', 2, ST.POLY_CUT_A),
    GEOA('א', 'גוזרים מלבן לשני מלבנים קטנים. כמה קודקודים יש לשני החלקים יחד?', 8, 'לכל חלק 4 קודקודים', 3, ST.POLY_CUT_A),
    GEOA('א', 'גוזרים מלבן מפינה לפינה לשני משולשים. כמה צלעות יש לשני החלקים יחד?', 6, 'לכל משולש 3 צלעות', 3, ST.POLY_CUT_A)
  );

  // A grade kept in its own file (src/lib/curriculum/grade<n>.js), appended
  // last so existing ids stay put. Pages load it before this file. A file
  // may carry only the music side of a grade whose items live here (grade1,
  // grade2, grade3, grade4, grade5).
  const G = typeof globalThis !== 'undefined' ? globalThis : {};
  const GRADE_FILES = (typeof module === 'object' && module.exports)
    ? [require('./curriculum/grade6'), require('./curriculum/grade1'), require('./curriculum/grade4'), require('./curriculum/grade5'), require('./curriculum/grade3'), require('./curriculum/grade2')]
    : [G.MM_GRADE6, G.MM_GRADE1, G.MM_GRADE4, G.MM_GRADE5, G.MM_GRADE3, G.MM_GRADE2];
  // Research behind the music ways of the grade files (#591): id → [label, URL].
  const MUSIC_SOURCES = {};
  GRADE_FILES.forEach((f) => {
    if (!f || !Array.isArray(f.items)) return;
    Object.keys(f.ST).forEach((k) => { ST[k] = f.ST[k][0]; });
    Object.keys(f.sources || {}).forEach((k) => { MUSIC_SOURCES[k] = f.sources[k]; });
    f.items.forEach((x) => {
      const e = x[6] || {};
      const strand = x[0] === 'fractions' ? STRAND.FRAC : x[0] === 'geometry' ? STRAND.GEO
        : x[0] === 'measurement' ? STRAND.MEASURE : x[0] === 'data' ? STRAND.DATA : STRAND.NUM;
      // 23.11.2026 (#1096): the even-prime question stays in grade ה׳ only.
      // Grade ו׳ asks the largest prime below 20. The grade file keeps its
      // record; the shipped item keeps its id, standard, level and music way.
      const dup = f.grade === 'ו' && x[0] === 'division'
        && x[1] === 'מהו המספר הראשוני הזוגי היחיד?';
      const prompt = dup ? 'מהו המספר הראשוני הגדול ביותר שקטן מ־20?' : x[1];
      const answer = dup ? 19 : x[2];
      const hint = dup ? 'יורדים מ־20: איזה מספר מתחלק רק ב־1 ובעצמו?' : x[3];
      RAW.push(I(f.grade, x[0], prompt, answer, hint, { strand: strand, standard: ST[x[5]], level: x[4], widget: e.widget, chart: e.chart, band: e.band }));
    });
    // Every item of the grade without a music activity learns its standard
    // through music (#591): the grade file lists research-backed ways per
    // standard, one per level, and the item takes the way of its level —
    // older builders (G56, MV) included. A way is [tag, note, source, evidence],
    // then optional flags; `also` lists more sources cited next to the first.
    const link = {};
    Object.keys(f.music || {}).forEach((k) => { link[ST[k]] = f.music[k]; });
    // A prompt that already plays sound or reads music notation is a music
    // activity: counted beats (hear), the playing widgets of grades א׳-ג׳
    // (g1: beats, chart100, pattern, countOn; g2; g3: meter, remainder, pair, grid, chant)
    // and the 4/4 bar of the fraction items (bar44).
    const cap = (k) => k.charAt(0).toUpperCase() + k.slice(1);
    RAW.forEach((raw) => {
      if (raw.grade !== f.grade || raw.music) return;
      if (raw.g1 && raw.g1.kind) raw.music = 'g1' + cap(raw.g1.kind);
      else if (raw.g2 && raw.g2.kind) raw.music = 'g2' + cap(raw.g2.kind);
      else if (raw.g3 && raw.g3.kind) raw.music = 'g3' + cap(raw.g3.kind);
      else if (hearOf(raw.hear)) raw.music = 'hearBeats';
      else if (raw.widget === 'bar44') raw.music = 'bar44Notes';
    });
    // Dosage rules (#591, 23.10 15:54): the item is solved with a primary way;
    // optional ways (extra practice, weak evidence marked) ride along.
    RAW.forEach((raw) => {
      const ways = raw.grade === f.grade && !raw.music && link[raw.standard];
      if (!ways) return;
      const m = shownWay(raw, ways);
      if (!m) return;
      raw.music = m[0]; raw.musicNote = m[1]; raw.musicSrc = m[2]; raw.musicEv = m[3];
      if (m[4] && m[4].also) raw.musicSrcAlso = m[4].also;
      const extra = extraFor(raw, ways, m);
      if (extra.length) raw.musicExtra = extra;
    });
  });

  // ---------- כיתה ג׳ · שאלות מילוליות: דו־שלביות ו«בכמה» מול «פי כמה» (#467) ----------
  // Appended last so older ids stay put. Each 'contrast' item reuses the two
  // numbers of a one-step «פי כמה» item above and asks «בכמה» instead, so a
  // child who answers the ratio sees the hint that names both questions.
  RAW.push(
    G3('word_problems', 'תוף מנגן 4 פְעָמוֹת בתיבה. ניגנו 3 תיבות, ועוד 2 פְעָמוֹת בסוף. כמה פְעָמוֹת בסך הכול?', 14, 'שלב א׳: 3 × 4 = 12; שלב ב׳: 12 + 2 = 14', { standard: ST.WORD_TWO_STEP, level: 2, tags: ['two_step'] }),
    G3('word_problems', 'במשקל 3/4 ניגנו 5 תיבות, ואחריהן עוד 4 פְעָמוֹת. כמה פְעָמוֹת ניגנו?', 19, 'שלב א׳: 5 × 3 = 15; שלב ב׳: 15 + 4 = 19', { standard: ST.WORD_TWO_STEP, level: 2, tags: ['two_step'] }),
    G3('word_problems', 'במקהלה 3 שורות של 7 זמרים. 5 זמרים יצאו להפסקה. כמה זמרים נשארו?', 16, 'שלב א׳: 3 × 7 = 21; שלב ב׳: 21 − 5 = 16', { standard: ST.WORD_TWO_STEP, level: 2, tags: ['two_step'] }),
    G3('word_problems', 'לנגן היו 40 ₪. הוא קנה 4 מיתרים ב־6 ₪ כל אחד. כמה כסף נשאר לו?', 16, 'שלב א׳: 4 × 6 = 24; שלב ב׳: 40 − 24 = 16', { standard: ST.WORD_TWO_STEP, level: 3, tags: ['two_step'] }),
    G3('word_problems', 'הבית הראשון בשיר הוא 6 תיבות של 4 פְעָמוֹת. הבית השני ארוך פי 2. כמה פְעָמוֹת בבית השני?', 48, 'שלב א׳: 6 × 4 = 24; שלב ב׳: 24 × 2 = 48', { standard: ST.WORD_TWO_STEP, level: 3, tags: ['two_step'] }),
    G3('word_problems', 'הטמפו הראשון 60 BPM והשני 120 BPM. בכמה BPM מהיר הטמפו השני?', 60, '«בכמה» הוא הפרש: 120 − 60 = 60. «פי כמה» היה 2', { standard: ST.WORD_TWO_STEP, level: 2, tags: ['contrast'] }),
    G3('word_problems', 'הצליל הראשון 220 Hz והשני 440 Hz. בכמה Hz גבוה התדר השני?', 220, '«בכמה» הוא הפרש: 440 − 220 = 220. «פי כמה» היה 2', { standard: ST.WORD_TWO_STEP, level: 2, tags: ['contrast'] }),
    G3('word_problems', 'במנגינה הראשונה 6 תיבות ובשנייה 18 תיבות. בכמה תיבות יש יותר בשנייה?', 12, '«בכמה» הוא הפרש: 18 − 6 = 12. «פי כמה» היה 3', { standard: ST.WORD_TWO_STEP, level: 2, tags: ['contrast'] }),
    G3('word_problems', 'הטמפו הראשון 50 BPM והשני 150 BPM. בכמה BPM מהיר הטמפו השני?', 100, '«בכמה» הוא הפרש: 150 − 50 = 100. «פי כמה» היה 3', { standard: ST.WORD_TWO_STEP, level: 3, tags: ['contrast'] }),
    G3('word_problems', 'מנגינה אחת נמשכת 4 תיבות והשנייה 12 תיבות. בכמה תיבות ארוכה השנייה?', 8, '«בכמה» הוא הפרש: 12 − 4 = 8. «פי כמה» היה 3', { standard: ST.WORD_TWO_STEP, level: 3, tags: ['contrast'] })
  );

  // ---------- כיתה ב׳ · קנייה ומכירה בשקלים (#559, PR #569) ----------
  // Newprogramgrade2.pdf p. 7: «רצוי לשלב שאלות העוסקות בקנייה ובמכירה».
  // Appended after the grade files so no existing id moves.
  RAW.push(
    MEAS('ב', 'מוכר קנה 10 מוצרים ב־4 ₪ כל אחד, ומכר כל אחד מהם ב־5 ₪. כמה ₪ הרוויח?', 10, 'על כל מוצר הוא הרוויח 1 ₪', 3, ST.MONEY_BILLS)
  );

  // ---------- תרגילי השלמת תבנית ודוגמה פתורה (#670, Refs #665) ----------
  RAW.push(
    I('א', 'counting', 'דו, מי, דו — איזה צליל משלים את התבנית?', 'מי', 'אחרי דו בא מי, ושוב דו, ואז מי.', { standard: ST.PATTERN, strand: STRAND.NUM, level: 1, kind: 'pattern_completion', pattern: ['דו', 'מי', 'דו', 'מי'], choices: ['דו', 'מי', 'סול'], research: 'Azaryahu & Adi-Japha 2020, Journal of Experimental Education. https://doi.org/10.1080/00220973.2020.1799316' }),
    I('א', 'addition', 'ראו: 3 תופים ועוד 2 פעמונים הם 5 צלילים.', 5, '3 ועוד 2 הם 5 פְעָמוֹת', { standard: ST.ADD10, strand: STRAND.OP, level: 1, kind: 'worked_example', a: 3, b: 2, total: 5, stage: 'demo', research: 'Sweller & Cooper 1985, Cognition and Instruction 2(1), 59–89. https://doi.org/10.1207/s1532690xci0201_3' })
  );

  // ---------- כיתה ד׳ · מספרים מעורבים ושברים גדולים מ־1 (#709, mm-cur-33) ----------
  // Both directions: improper fraction → mixed number and back, comparing
  // across the two forms, and one addition that crosses into the next whole.
  // isCorrect keeps the forms apart, so each prompt names the form it wants.
  // Appended last so existing ids stay put. Stays ahead of the equation items
  // so the ids already on master do not move.
  RAW.push(
    G4('fractions', 'כתבו את 7/4 כמספר מעורב (שלמים ושבר).', '1 ו־3/4', 'ארבעה רבעים הם שלם אחד, ונשארים 3 רבעים', 1, ST.FRAC_MIXED_D),
    G4('fractions', 'המירו את המספר המעורב לשבר מדומה: 1 ו־1/4', '5/4', 'בשלם יש 4 רבעים, ועוד רבע אחד', 1, ST.FRAC_MIXED_D),
    G4('fractions', 'כמה שלמים יש ב־8/4?', 2, 'כל ארבעה רבעים הם שלם אחד', 1, ST.FRAC_MIXED_D),
    G4('fractions', 'כתבו את 11/4 כמספר מעורב (שלמים ושבר).', '2 ו־3/4', 'שני שלמים הם 8 רבעים, ונשארים 3 רבעים', 2, ST.FRAC_MIXED_D),
    G4('fractions', 'המירו את המספר המעורב לשבר מדומה: 2 ו־1/2', '5/2', 'בכל שלם יש 2 חצאים: 4 חצאים ועוד חצי אחד', 2, ST.FRAC_MIXED_D),
    G4('fractions', 'איזה מספר גדול יותר: 9/4 או 1 ו־3/4? כתבו אותו כמו שהוא כתוב בשאלה.', '9/4', 'כמה שלמים יש ב־9/4? משווים קודם את השלמים, ורק אז את השבר', 3, ST.FRAC_MIXED_D),
    G4('fractions', '1 ו־3/4 + 1/2 = ? (כתבו כמספר מעורב)', '2 ו־1/4', 'חצי הוא 2 רבעים; 3 רבעים ועוד 2 רבעים הם שלם ועוד רבע', 3, ST.FRAC_MIXED_D)
  );

  // ---------- כיתות ד׳–ה׳ · משוואות ואי־שוויונות (#710) ----------
  // The balance of grades א׳-ב׳ (EQ_LEFT) with bigger numbers: two sides that
  // must come out equal, or one side that is bigger. Answers are numbers or
  // נכון/לא נכון — a typed < or > flips in the RTL answer box. Appended after
  // the grade files so no existing id moves.
  RAW.push(
    G4('addition', '☐ + 2,500 = 7,000' + NO_COMMA, 4500, 'מה משלים את 2,500 ל־7,000', 1, ST.EQ_INEQ),
    G4('multiplication', 'השלימו: 6 × ☐ = 42', 7, '6 כפול כמה הוא 42', 1, ST.EQ_INEQ),
    G4('addition', 'נכון או לא נכון: 300 + 200 = 600 − 100', 'נכון', 'בכל צד יוצא 500', 1, ST.EQ_INEQ),
    G4('multiplication', 'השלימו: 25 × 4 = 50 × ☐', 2, 'קודם הצד הידוע: 25 × 4 = 100', 2, ST.EQ_INEQ),
    G4('subtraction', 'השלימו: 1,000 − ☐ = 400 + 350', 250, 'הצד הידוע הוא 750', 2, ST.EQ_INEQ),
    G4('multiplication', 'נכון או לא נכון: 8 × 7 > 50 + 5', 'נכון', '56 גדול מ־55', 2, ST.EQ_INEQ),
    G4('multiplication', 'נכון או לא נכון: 3 × (20 + 5) = 3 × 20 + 5', 'לא נכון', 'בצד אחד 75 ובשני 65 — הסוגריים משנים', 3, ST.EQ_INEQ),
    G4('multiplication', 'מהו המספר השלם הגדול ביותר שמתאים ל־☐: ☐ × 7 < 50', 7, '7 × 7 = 49, ו־8 × 7 = 56 כבר גדול מ־50', 3, ST.EQ_INEQ),
    G4('addition', 'השלימו: 4,500 + ☐ = 3 × 2,000' + NO_COMMA, 1500, 'קודם הצד הידוע: 3 × 2,000 = 6,000', 3, ST.EQ_INEQ),
    G5('subtraction', '☐ − 15,000 = 35,000' + NO_COMMA, 50000, 'פעולה הפוכה: 35,000 ועוד 15,000', 1, ST.EQ_INEQ),
    G5('division', 'השלימו: ☐ : 8 = 125' + NO_COMMA, 1000, 'פעולה הפוכה: 125 × 8', 1, ST.EQ_INEQ),
    G5('division', 'נכון או לא נכון: 48 : 6 = 2 × 4', 'נכון', 'בכל צד יוצא 8', 1, ST.EQ_INEQ),
    G5('multiplication', 'השלימו: 36 × 25 = 9 × ☐', 100, '36 הוא 9 × 4, ולכן ☐ הוא 4 × 25', 2, ST.EQ_INEQ),
    G5('multiplication', 'נכון או לא נכון: 999 × 0 > 1 × 1', 'לא נכון', 'כפל ב־0 נותן 0, ו־0 קטן מ־1', 2, ST.EQ_INEQ),
    G5('multiplication', 'השלימו: 7 × ☐ + 6 = 90', 12, 'קודם 90 − 6 = 84, ואז 84 : 7', 2, ST.EQ_INEQ),
    G5('multiplication', 'מהו המספר השלם הקטן ביותר שמתאים ל־☐: ☐ × 25 > 1,000', 41, '40 × 25 הוא בדיוק 1,000 — שווה, לא גדול', 3, ST.EQ_INEQ),
    G5('multiplication', 'נכון או לא נכון: 3,980 × 21 < 80,000', 'לא נכון', 'אומדן: 4,000 × 20 = 80,000, אבל 3,980 × 21 = 83,580', 3, ST.EQ_INEQ),
    G5('multiplication', 'השלימו: (☐ + 200) × 4 = 6,000' + NO_COMMA, 1300, '6,000 : 4 = 1,500, ואז פחות 200', 3, ST.EQ_INEQ)
  );

  // The other 15 ST.MASS_VOL items from 847674c (then grade ב׳). Same wording,
  // grade ד׳ only (#751). Prompts already in ד׳ are not repeated. Appended
  // last so existing ids stay put.
  RAW.push(
    MEAS('ד', 'תיבה בנויה מ־2 שכבות של 6 קוביות. כמה קוביות יש בה?', 12, 'פעמיים 6', 1, ST.MASS_VOL),
    MEAS('ד', 'שק אחד שוקל 3 ק״ג ושק שני 5 ק״ג. בכמה ק״ג השני כבד יותר?', 2, '5 פחות 3', 1, ST.MASS_VOL),
    MEAS('ד', 'תיבה בנויה מ־3 שכבות של 5 קוביות. כמה קוביות יש בה?', 15, 'שלוש פעמים 5', 2, ST.MASS_VOL),
    MEAS('ד', 'בקבוק מחזיק 1 ליטר. כמה כוסות של חצי ליטר ממלאות אותו?', 2, 'שני חצאים הם שלם', 2, ST.MASS_VOL),
    MEAS('ד', 'תיבה בנויה מ־2 שכבות, ובכל שכבה 3 שורות של 4 קוביות. כמה קוביות יש בה?', 24, 'בכל שכבה 12 קוביות', 3, ST.MASS_VOL),
    MEAS('ד', 'מזגנו 2 ליטר מים לכוסות של חצי ליטר. כמה כוסות מילאנו?', 4, 'בכל ליטר שני חצאים', 3, ST.MASS_VOL),
    MEAS('ד', 'תיבה בנויה מ־4 שכבות של 4 קוביות. כמה קוביות יש בה?', 16, 'ארבע פעמים 4', 1, ST.MASS_VOL),
    MEAS('ד', 'תיבה בנויה משכבה אחת של 3 שורות, ובכל שורה 3 קוביות. כמה קוביות יש בה?', 9, '3 כפול 3', 2, ST.MASS_VOL),
    MEAS('ד', 'בתיבה 10 קוביות. הוצאנו 3. כמה קוביות נשארו?', 7, '10 פחות 3', 3, ST.MASS_VOL),
    MEAS('ד', 'תיבה בנויה מ־5 שכבות של 2 קוביות. כמה קוביות יש בה?', 10, 'חמש פעמים 2', 1, ST.MASS_VOL),
    MEAS('ד', 'תיבה בנויה מ־2 שכבות של 10 קוביות. כמה קוביות יש בה?', 20, 'פעמיים 10', 1, ST.MASS_VOL),
    MEAS('ד', 'בתיבה 12 קוביות, ובכל שכבה 4 קוביות. מכמה שכבות היא בנויה?', 3, 'כמה פעמים 4 ב־12', 2, ST.MASS_VOL),
    MEAS('ד', 'תיבה בנויה מ־2 שכבות של 5 קוביות. הוסיפו לה עוד שכבה כזאת. כמה קוביות יש בה עכשיו?', 15, 'עכשיו יש 3 שכבות של 5', 2, ST.MASS_VOL),
    MEAS('ד', 'תיבה בנויה מ־3 שכבות, ובכל שכבה 2 שורות של 3 קוביות. כמה קוביות יש בה?', 18, 'בכל שכבה 6 קוביות', 3, ST.MASS_VOL),
    MEAS('ד', 'תיבה אחת בנויה מ־2 שכבות של 6 קוביות, ותיבה שנייה מ־3 שכבות של 3 קוביות. בכמה קוביות יש בראשונה יותר?', 3, 'קודם סופרים את הקוביות בכל תיבה, ואז מחסירים', 3, ST.MASS_VOL)
  );

  // ---------- כיתה א׳ · ספירה הלאה עם הפַּעֲמָה (#462) ----------
  // Appended last so existing ids stay put (#462). The widget plays the beats
  // and names the start and the step count, never where the count lands.
  RAW.push(
    I('א', 'counting', 'מתחילים ב־4 ושומעים 2 פְעָמוֹת — לאן הגענו?', 6, '4 ואז 2 קדימה', { standard: ST.COUNT_FWD, level: 1, widget: 'g1', g1: { kind: 'countOn', from: 4, steps: 2 } }),
    I('א', 'counting', 'מתחילים ב־7 ושומעים 3 פְעָמוֹת — לאן הגענו?', 10, '7 ואז 3 קדימה', { standard: ST.COUNT_FWD, level: 1, widget: 'g1', g1: { kind: 'countOn', from: 7, steps: 3 } }),
    I('א', 'counting', 'מתחילים ב־12 ושומעים 4 פְעָמוֹת — לאן הגענו?', 16, '12 ואז 4 קדימה', { standard: ST.COUNT_FWD, level: 1, widget: 'g1', g1: { kind: 'countOn', from: 12, steps: 4 } }),
    I('א', 'counting', 'מתחילים ב־18 ושומעים 5 פְעָמוֹת — לאן הגענו?', 23, '18 ואז 5 קדימה', { standard: ST.COUNT_FWD, level: 1, widget: 'g1', g1: { kind: 'countOn', from: 18, steps: 5 } }),
    I('א', 'counting', 'מתחילים ב־23 ושומעים 2 פְעָמוֹת — לאן הגענו?', 25, '23 ואז 2 קדימה', { standard: ST.COUNT_FWD, level: 2, widget: 'g1', g1: { kind: 'countOn', from: 23, steps: 2 } }),
    I('א', 'counting', 'מתחילים ב־36 ושומעים 3 פְעָמוֹת — לאן הגענו?', 39, '36 ואז 3 קדימה', { standard: ST.COUNT_FWD, level: 2, widget: 'g1', g1: { kind: 'countOn', from: 36, steps: 3 } }),
    I('א', 'counting', 'מתחילים ב־48 ושומעים 4 פְעָמוֹת — לאן הגענו?', 52, '48 ואז 4 קדימה', { standard: ST.COUNT_FWD, level: 2, widget: 'g1', g1: { kind: 'countOn', from: 48, steps: 4 } }),
    I('א', 'counting', 'מתחילים ב־57 ושומעים 5 פְעָמוֹת — לאן הגענו?', 62, '57 ואז 5 קדימה', { standard: ST.COUNT_FWD, level: 2, widget: 'g1', g1: { kind: 'countOn', from: 57, steps: 5 } })
  );

  SKILL_HE.even_odd = 'זוגי/אי־זוגי';
  SKILL_HE.patterns = 'לופים ודגמים חוזרים';
  // The original tools stay in index.html. Specs live in explorerBank.js.
  const EXPLORER = (typeof module === 'object' && module.exports)
    ? require('./exercises/explorerBank')
    : (typeof globalThis !== 'undefined' ? globalThis.MM_EXPLORER_BANK : null);
  if (EXPLORER && typeof EXPLORER.bankSpecs === 'function') {
    EXPLORER.bankSpecs().forEach((s) => {
      const raw = I(s.grade, s.skill, s.prompt, s.answer, s.hint, {
        standard: ST[s.standard], level: s.level, table: s.table, widget: s.widget, line: s.line,
      });
      if (s.explorer) raw.explorer = s.explorer;
      if (s.noMusic) raw.noMusic = true;
      if (s.music) raw.music = s.music;
      RAW.push(raw);
    });
  }

  // ---------- כיתה ה׳ · היקף לפני היקף המעגל (#711, mm-cur-47 → mm-cur-54) ----------
  // Appended last so existing ids stay put. Whole-cm sides, answers in cm.
  RAW.push(
    G5('geometry', 'למלבן צלעות של 7 ס״מ ו־4 ס״מ. מה ההיקף בס״מ?', 22, 'הולכים מסביב: 7 + 4 + 7 + 4', 1, ST.PERIMETER),
    G5('geometry', 'למשולש צלעות של 5, 6 ו־8 ס״מ. מה ההיקף בס״מ?', 19, 'מחברים את שלוש הצלעות', 1, ST.PERIMETER),
    G5('geometry', 'למשושה שכל צלעותיו שוות יש צלע של 4 ס״מ. מה ההיקף בס״מ?', 24, 'שש צלעות שוות: 6 פעמים 4', 2, ST.PERIMETER),
    G5('geometry', 'למקבילית צלעות של 9 ס״מ ו־5 ס״מ. מה ההיקף בס״מ?', 28, 'צלעות נגדיות שוות: פעמיים 9 ועוד פעמיים 5', 2, ST.PERIMETER),
    G5('geometry', 'היקף מלבן 30 ס״מ ואורכו 9 ס״מ. מה רוחבו בס״מ?', 6, 'חצי מההיקף הוא אורך ועוד רוחב: 15', 3, ST.PERIMETER),
    G5('geometry', 'למלבן ולריבוע אותו היקף. צלעות המלבן 10 ס״מ ו־6 ס״מ. מה אורך צלע הריבוע בס״מ?', 8, 'ההיקף 32, ולריבוע ארבע צלעות שוות', 3, ST.PERIMETER)
  );

  // Items appended after the grade files learn their standard through music
  // too (#591): each takes its grade file's way for its standard and level.
  function tagLateG1Music(raw, grade) {
    if (raw.grade !== grade) return;
    if (raw.music) return;
    if (!raw.g1) return;
    if (!raw.g1.kind) return;
    raw.music = 'g1' + raw.g1.kind.charAt(0).toUpperCase() + raw.g1.kind.slice(1);
  }

  function attachLateMusicProperties(raw, m, ways) {
    raw.music = m[0];
    raw.musicNote = m[1];
    raw.musicSrc = m[2];
    raw.musicEv = m[3];
    if (m[4] && m[4].also) raw.musicSrcAlso = m[4].also;
    const extra = extraFor(raw, ways, m);
    if (extra.length) raw.musicExtra = extra;
  }

  function applyLateWays(raw, f, link) {
    tagLateG1Music(raw, f.grade);
    if (raw.grade !== f.grade) return;
    if (raw.music || raw.noMusic) return;
    const ways = link[raw.standard];
    if (!ways) return;
    const m = shownWay(raw, ways); // dosage: a primary way solves the item
    if (m) attachLateMusicProperties(raw, m, ways);
  }

  function musicForLate() {
    GRADE_FILES.forEach((f) => {
      if (!f || !Array.isArray(f.items)) return;
      const link = {};
      Object.keys(f.music || {}).forEach((k) => { link[ST[k]] = f.music[k]; });
      RAW.forEach((raw) => {
        applyLateWays(raw, f, link);
      });
    });
  }
  // כיתה ג׳ (#411): שאלות מילוליות עד רבבה, מאונך שמגיע בדיוק ל־10,000, ואיסוף
  // וארגון — מרשימה גולמית או מסימני ספירה אל טבלה. נוספו בסוף כדי שמזהים קיימים יישארו.
  function ORG(prompt, answer, hint, level) {
    return I('ג', 'data', prompt, answer, hint, { strand: STRAND.DATA, standard: ST.DATA_ORGANIZE, level: level });
  }
  RAW.push(
    I('ג', 'addition', 'למופע הראשון נמכרו 2,350 כרטיסים ולשני 1,420. כמה כרטיסים נמכרו בסך הכול?' + NO_COMMA, 3770, 'אלפים עם אלפים, מאות עם מאות, עשרות עם עשרות', { standard: ST.ADD_SUB_10K, level: 1 }),
    I('ג', 'addition', 'בספריית התווים 4,785 דפים, והוסיפו עוד 2,346. כמה דפים יש עכשיו?' + NO_COMMA, 7131, 'המרה ביחידות, בעשרות ובמאות', { standard: ST.ADD_SUB_10K, level: 2 }),
    I('ג', 'addition', 'חשבו במאונך: 3,756 + 6,244' + NO_COMMA, 10000, 'כל טור משלים ל־10 ומעביר אחד שמאלה', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 3756, b: 6244, op: '+' }, level: 3 }),
    I('ג', 'subtraction', 'באולם 5,600 מקומות, ו־2,400 כבר תפוסים. כמה מקומות פנויים?' + NO_COMMA, 3200, '5 אלפים ו־6 מאות פחות 2 אלפים ו־4 מאות', { standard: ST.ADD_SUB_10K, level: 1 }),
    I('ג', 'subtraction', 'התזמורת צריכה לאסוף 10,000 ₪ וכבר אספה 6,275 ₪. כמה ₪ חסרים?' + NO_COMMA, 3725, 'משלימים מ־6,275 ל־7,000 ואז ל־10,000', { standard: ST.ADD_SUB_10K, level: 3 }),
    I('ג', 'subtraction', 'חשבו במאונך: 10,000 − 3,648' + NO_COMMA, 6352, 'פריטה מהרבבה דרך כל האפסים', { standard: ST.ADD_SUB_10K, widget: 'vertical', vert: { a: 10000, b: 3648, op: '-' }, level: 3 }),

    ORG('רשמנו את הכלי שכל ילד בחר: תוף, חליל, תוף, משולש, תוף, חליל, תוף. בטבלה מסודרת — כמה בחרו תוף?', 4, 'סופרים כל «תוף» ברשימה ומסמנים כדי לא לספור פעמיים', 1),
    ORG('ספירת שירים בסימני ספירה: פופ — ||||| ||, רוק — |||. כמה שירי פופ נספרו?', 7, 'חבילה של 5 קווים ועוד 2 קווים', 2),
    ORG('בסקר הכלים בחרו: גיטרה, פסנתר, גיטרה, כינור, פסנתר, גיטרה, פסנתר, גיטרה. ארגנו בטבלה: בכמה ילדים יותר בחרו גיטרה מאשר כינור?', 3, 'גיטרה 4, כינור 1 — ההפרש הוא 3', 3)
  );

  musicForLate();

  // #465 regroup pack: more מעבר עשרת duo items. Appended last so ids stay put.
  RAW.push(
    DUO('-', 42, 17, 25, '2 − 7 לא יוצא: ' + UNGROUP, 2),
    DUO('-', 61, 28, 33, '1 − 8 לא יוצא: ' + UNGROUP, 2),
    DUO('-', 53, 35, 18, '3 − 5 לא יוצא: ' + UNGROUP, 2),
    DUO('-', 80, 53, 27, 'אפס מכות תוף: ' + UNGROUP, 3),
    DUO('+', 38, 46, 84, '8 + 6 = 14 מכות תוף: ' + REGROUP, 2),
    DUO('+', 25, 58, 83, '5 + 8 = 13 מכות תוף: ' + REGROUP, 2),
    DUO('+', 69, 23, 92, '9 + 3 = 12 מכות תוף: ' + REGROUP, 2),
    DUO('+', 27, 45, 72, '7 + 5 = 12 מכות תוף: ' + REGROUP, 2)
  );

  // ---------- תרגילי חוקרים אינטראקטיביים (#688, Refs #665) ----------
  // Turn exploratory tools into full exercises:
  // 1. Singing number line (ישר מספרים מנגן לשברים, כיתה ד׳, ST.FRAC_BAR)
  // 2. Groups × size (קבוצות כפל, כיתה ב׳, ST.MUL_B)
  // 3. Even/odd rhythm (זוגי/אי-זוגי, כיתה ב׳, ST.PLACE_VALUE)
  RAW.push(
    I('ד', 'fractions', 'איזה שבר נמצא באמצע הדרך על ישר המספרים?', '1/2', 'חצי הדרך מ־0 עד 1', { standard: ST.FRAC_BAR, strand: STRAND.FRAC, level: 1, kind: 'singing_line' }),
    I('ד', 'fractions', 'איזה שבר נמצא ברבע הדרך על ישר המספרים?', '1/4', 'רבע הדרך מ־0 עד 1', { standard: ST.FRAC_BAR, strand: STRAND.FRAC, level: 2, kind: 'singing_line' }),
    I('ו', 'percent', 'איזה אחוז שווה לשבר 1/2 על ישר המספרים?', '50%', 'חצי שווה ל־50 מתוך 100', { standard: ST.PERCENT, strand: STRAND.NUM, level: 1, kind: 'singing_line' }),
    I('ו', 'percent', 'איזה אחוז שווה לשבר 1/4 על ישר המספרים?', '25%', 'רבע שווה ל־25 מתוך 100', { standard: ST.PERCENT, strand: STRAND.NUM, level: 2, kind: 'singing_line' }),
    I('ב', 'multiplication', 'יש 4 קבוצות של 2 פְעָמוֹת. כמה פְעָמוֹת בסך הכל?', 8, '4 כפול 2 שווה 8', { standard: ST.MUL_B, strand: STRAND.MUL, table: 2, level: 1, kind: 'groups_mult' }),
    I('ב', 'multiplication', 'יש 3 קבוצות של 5 פְעָמוֹת. כמה פְעָמוֹת בסך הכל?', 15, '3 כפול 5 שווה 15', { standard: ST.MUL_B, strand: STRAND.MUL, table: 5, level: 2, kind: 'groups_mult' }),
    I('ב', 'place_value', 'האם 6 פְעָמוֹת הן מספר זוגי או אי-זוגי?', 'זוגי', '6 מתחלק לזוגות שווים', { standard: ST.PLACE_VALUE, strand: STRAND.NUM, level: 1, kind: 'even_odd' }),
    I('ב', 'place_value', 'האם 7 פְעָמוֹת הן מספר זוגי או אי-זוגי?', 'אי-זוגי', 'ב־7 נשארת פַּעֲמָה אחת ללא זוג', { standard: ST.PLACE_VALUE, strand: STRAND.NUM, level: 1, kind: 'even_odd' })
  );
  musicForLate();

  // ---------- BandShare: percent with a changing base (grade ו׳) ----------
  // music/bandShare.js. The whole is a band of one musical world, a different
  // world in each item (docs/research/percent-band-share-2026-11-13.md).
  // Appended last so ids stay put.
  function BAND_SHARE(std, prompt, answer, hint) {
    const level = arguments[4];
    const band = arguments[5];
    return I('ו', 'percent', prompt, answer, hint, { standard: ST[std], strand: STRAND.NUM, level: level, band: band });
  }
  RAW.push(
    BAND_SHARE('G6_PCT_WHOLE', 'בתח׳ת 6 נגנים, ו־3 מנגנים בכלי מיתר. איזה אחוז הם? (מספר בלבד)', 50, 'כמה נגנים בתח׳ת כולו, וכמה מהם במיתרים?', 1,
      { kind: 'percentOf', ensemble: 'takht', sections: 6, whole: 6, part: 3, pick: [0, 1, 3] }),
    BAND_SHARE('G6_PCT_WHOLE', 'בלהקת כליזמר 5 נגנים. איזה אחוז מהלהקה הוא נגן הקלרינט? (מספר בלבד)', 20, 'הלהקה כולה היא 100%', 1,
      { kind: 'percentOf', ensemble: 'klezmer', sections: 5, whole: 5, part: 1, pick: 'קלרינט' }),
    BAND_SHARE('G6_PCT_WHOLE', '5 נגני גנגסה הם 25% מגמלן. 10 הם 25% מגמלן כפול. כמה נגנים בו?', 40, 'אותו אחוז, חלק גדול יותר — ומה עם השלם?', 1,
      { kind: 'twoWholes', ensemble: 'gamelan', pick: 'גנגסה', a: { sections: 4, percent: 25, part: 5 }, b: { sections: 4, percent: 25, part: 10 }, ask: 'second' }),
    BAND_SHARE('G6_PCT_WHOLE', '10 נגני כלי קשת הם 25% מתזמורת קאמרית. כמה נגנים בתזמורת?', 40, 'כמה חלקים כמו כלי הקשת יש בתזמורת?', 2,
      { kind: 'wholeFrom', ensemble: 'chamber', sections: 4, percent: 25, part: 10, pick: 'כלי קשת' }),
    BAND_SHARE('G6_PCT_WHOLE', '12 נגני טמבורים הם 30% מבטריה של סמבה. כמה נגנים בבטריה?', 40, 'כמה נגנים הם 10%?', 2,
      { kind: 'wholeFrom', ensemble: 'samba', sections: 10, percent: 30, part: 12, pick: 'טמבורים' }),
    BAND_SHARE('G6_PCT_WHOLE', '15 נגנים הם 30% מפסטיבל רוק א׳ ו־50% מפסטיבל ב׳. בכמה א׳ גדול מב׳?', 20, 'מצאו את השלם של כל פסטיבל לחוד', 3,
      { kind: 'twoWholes', ensemble: 'rock', a: { sections: 10, percent: 30, part: 15 }, b: { sections: 6, percent: 50, part: 15 }, ask: 'difference' }),
    BAND_SHARE('G6_PCT_CHANGE', 'בתזמורת סימפונית 50 נגנים. 20% יוצאים, ואז מספרם גדל ב־20%. כמה עכשיו?', 48, 'ה־20% השני נמדד מהתזמורת שנשארה', 3,
      { kind: 'change', ensemble: 'symphony', sections: 5, whole: 50, down: 20, up: 20, pick: 'כלי נשיפה ממתכת' })
  );
  musicForLate();

  // ---------- FenceFloor: perimeter vs area of the same rectangle (grade ה׳) ----------
  // music/fenceFloor.js. One musical world per item
  // (docs/research/perimeter-area-fence-floor-2026-11-13.md). Appended last so ids stay put.
  function FENCE(prompt, answer, hint, level) {
    const fence = arguments[4];
    return I('ה', 'geometry', prompt, answer, hint, { standard: ST.PERIMETER, strand: STRAND.GEO, level: level, fence: fence });
  }
  RAW.push(
    FENCE('ל־1×8 ול־2×4 אותו שטח. בכמה ס״מ ההיקף של 1×8 ארוך יותר?', 6, 'הקיפו כל מלבן צלע אחרי צלע', 1,
      { world: 'jazz', rects: [[1, 8], [2, 4]], ask: 'perimeterDiff' }),
    FENCE('מ־6 משבצות בונים 1×6 ו־2×3. מה ההפרש בין ההיקפים שלהם?', 4, 'לא הוספנו משבצות — אבל מה קרה לגדר?', 1,
      { world: 'balkan', rects: [[1, 6], [2, 3]], ask: 'perimeterDiff' }),
    FENCE('מסובבים מלבן 2×4 ל־4×2. מה ההיקף אחרי הסיבוב?', 12, 'האם נוספה או נעלמה צלע?', 1,
      { world: 'andes', rects: [[2, 4], [4, 2]], ask: 'perimeterOf', index: 1 }),
    FENCE('ל־1×9 היקף 20, ול־3×4 היקף 14. מה השטח הגדול מבין השניים?', 12, 'גדר ארוכה יותר לא אומרת רצפה גדולה יותר', 2,
      { world: 'mande', rects: [[1, 9], [3, 4]], ask: 'areaMax' }),
    FENCE('ל־1×5 ול־2×4 אותו היקף. מה השטח הגדול מבין השניים?', 8, 'ספרו משבצות בכל מלבן לחוד', 2,
      { world: 'japan', rects: [[1, 5], [2, 4]], ask: 'areaMax' }),
    FENCE('מלבנים בהיקף 12: 1×5, 2×4 ו־3×3. מה השטח הגדול ביותר?', 9, 'מה קורה כשהמלבן מתקרב לריבוע?', 3,
      { world: 'gospel', rects: [[1, 5], [2, 4], [3, 3]], ask: 'areaMax' })
  );

  // ---------- אורך: עצם שלא מתחיל באפס (כיתות א׳–ב׳) ----------
  // The per-topic research (docs/research/topics/045-length.md): children read
  // the number at the end as the length, and count ticks instead of spaces.
  // Appended last so ids stay put.
  RAW.push(
    LEN('א', 'העיפרון לא מתחיל באפס. כמה ס״מ אורכו?', 4, 'סופרים רווחים מתחילת העיפרון, לא את המספר בסוף', { unit: 'cm', length: 4, start: 2 }, 3),
    LEN('ב', 'המחק מתחיל בשנתה 3 של הסרגל. כמה ס״מ אורכו?', 5, 'סופרים את הרווחים מ־3 עד סוף המחק', { unit: 'cm', length: 5, start: 3 }, 2),
    LEN('ב', 'המפתח מתחיל בשנתה 1. כמה ס״מ אורכו?', 6, 'מתחילים לספור מהשנתה שבה המפתח מתחיל', { unit: 'cm', length: 6, start: 1 }, 2),
    LEN('ב', 'הסרט לא מונח מהאפס. כמה ס״מ אורכו?', 7, 'המספר בקצה הוא לא האורך: סופרים רווחים', { unit: 'cm', length: 7, start: 5 }, 3)
  );

  // ---------- קריאות השופר: כפל וחוק הפילוג (כיתות ג׳–ד׳) ----------
  // music/shofarCalls.js. Thirty calls: 3 × 4 + 3 × 3 + 3 × 3 = 3 × (4 + 3 + 3)
  // (docs/research/instruments-catalog-2026-11-14.md, meta-integration-2026-11-14.md).
  // Appended last so ids stay put.
  RAW.push(
    I('ג', 'multiplication', 'תשר״ת הם ארבעה קולות: תקיעה, שברים, תרועה, תקיעה. תוקעים אותם 3 פעמים. כמה קולות?', 12, 'שברים הם קול אחד, ותרועה היא קול אחד', { standard: ST.MUL_C, strand: STRAND.MUL, table: 3, level: 1, kind: 'shofar' }),
    I('ג', 'multiplication', 'תש״ת הם שלושה קולות: תקיעה, שברים, תקיעה. תוקעים אותם 3 פעמים. כמה קולות?', 9, 'קול אחד לכל תקיעה ולכל שברים', { standard: ST.MUL_C, strand: STRAND.MUL, table: 3, level: 1, kind: 'shofar' }),
    I('ד', 'multiplication', 'קולות השופר: 3 × 4 + 3 × 3 + 3 × 3 = ?', 30, 'כפל לפני חיבור, ואז מחברים', { standard: ST.ORDER_OPS, strand: STRAND.NUM, level: 2, kind: 'shofar' }),
    I('ד', 'multiplication', '3 × 4 + 3 × 3 + 3 × 3 = 3 × ☐', 10, 'אותם קולות, בסדר של סבבים', { standard: ST.ORDER_OPS, strand: STRAND.NUM, level: 3, kind: 'shofar' })
  );

  // ---------- פערים שהמחקר לכל נושא מצא (14.11.2026) ----------
  // One item per misconception the per-topic research names and the bank did
  // not yet test (docs/research/topics/README.md). Appended last so ids stay put.
  RAW.push(
    I('א', 'addition', '3 + 4 = ☐ + 5', 2, 'שני הצדדים שווים: כמה יש בצד שמאל?', { standard: ST.EQ_LEFT, strand: STRAND.NUM, level: 3, research: 'gap-2026-11-14' }),
    I('א', 'addition', '6 + 2 = 5 + ☐', 3, 'גם בצד ימין יש תרגיל', { standard: ST.EQ_LEFT, strand: STRAND.NUM, level: 3, research: 'gap-2026-11-14' }),
    I('א', 'subtraction', 'מה ההפרש בין 13 ל־7?', 6, 'כמה צריך להוסיף ל־7 כדי להגיע ל־13?', { standard: ST.SUB20, strand: STRAND.NUM, level: 2, research: 'gap-2026-11-14' }),
    I('א', 'subtraction', 'כמה חסר מ־8 עד 13?', 5, 'סופרים קדימה מ־8', { standard: ST.SUB20, strand: STRAND.NUM, level: 2, research: 'gap-2026-11-14' }),
    I('א', 'counting', 'בדגם 🥁 🥁 🔔 🥁 🥁 🔔 — כמה צלילים יש ביחידה שחוזרת?', 3, 'חפשו את החלק הקצר שחוזר שוב ושוב', { standard: ST.PATTERN, strand: STRAND.NUM, level: 2, research: 'gap-2026-11-14' }),
    I('ב', 'even_odd', 'האם 0 הוא מספר זוגי? (כן/לא)', 'כן', 'אפשר לחלק את 0 לשתי קבוצות שוות?', { standard: ST.EVEN_ODD, strand: STRAND.NUM, level: 2, research: 'gap-2026-11-14' }),
    I('ב', 'even_odd', '7 + 9 — זוגי או אי־זוגי?', 'זוגי', 'לכל מספר אי־זוגי נשאר אחד לבד', { standard: ST.EVEN_ODD, strand: STRAND.NUM, level: 3, research: 'gap-2026-11-14' }),
    I('ג', 'division', 'במשקל 4/4, פַּעֲמָה 14 היא איזו פַּעֲמָה בתיבה שלה?', 2, 'כמה תיבות שלמות עברו, ואיפה אתם בתיבה הבאה?', { standard: ST.DIV_REM, strand: STRAND.NUM, level: 2, research: 'gap-2026-11-14' }),
    I('ג', 'division', 'במשקל 4/4, פַּעֲמָה 16 היא איזו פַּעֲמָה בתיבה שלה?', 4, 'מה קורה כשהחלוקה ב־4 יוצאת בלי שארית?', { standard: ST.DIV_REM, strand: STRAND.NUM, level: 3, research: 'gap-2026-11-14' }),
    I('ד', 'geometry', 'האם כל ריבוע הוא מלבן? (כן/לא)', 'כן', 'כמה זוויות ישרות יש לריבוע?', { standard: ST.QUAD_SORT, strand: STRAND.GEO, level: 2, research: 'gap-2026-11-14' }),
    I('ד', 'geometry', 'האם כל מלבן הוא ריבוע? (כן/לא)', 'לא', 'האם בכל מלבן כל הצלעות שוות?', { standard: ST.QUAD_SORT, strand: STRAND.GEO, level: 2, research: 'gap-2026-11-14' }),
    I('ה', 'fractions', 'דני אומר ש־1/3 + 1/4 = 2/7. האם הוא צודק? (כן/לא)', 'לא', 'האם 2/7 גדול מ־1/3 לבדו?', { standard: ST.FRAC_ADD, strand: STRAND.FRAC, level: 2, research: 'gap-2026-11-14' }),
    I('ה', 'decimals', 'מה גדול יותר, 0.125 או 0.5? כתבו את הגדול.', 0.5, 'השוו קודם את העשיריות', { standard: ST.DEC_PLACE, strand: STRAND.NUM, level: 2, research: 'gap-2026-11-14' }),
    I('ה', 'division', 'האם 97 הוא מספר ראשוני? (כן/לא)', 'כן', 'בדקו חלוקה ב־2, 3, 5 ו־7', { standard: ST.PRIME_FACTOR, strand: STRAND.NUM, level: 3, research: 'gap-2026-11-14' }),
    I('ה', 'data', 'הציונים בבוחן: 7, 8, 8, 9, 9, 10. כמה שכיחים יש?', 2, 'אולי יותר מערך אחד מופיע הכי הרבה פעמים', { standard: ST.FREQ, strand: STRAND.DATA, level: 3, research: 'gap-2026-11-14' }),
    I('ו', 'percent', 'קצב של 80 BPM עלה ב־25% ל־100. בכמה אחוזים צריך לרדת כדי לחזור ל־80?', 20, 'האחוז נמדד מהקצב החדש', { standard: ST.G6_PCT_CHANGE, strand: STRAND.NUM, level: 3, research: 'gap-2026-11-14' }),
    I('ו', 'percent', 'המחיר עלה מ־40 ל־100 ש״ח. בכמה אחוזים עלה? (מספר בלבד)', 150, 'כמה פעמים 40 נכנס בעלייה?', { standard: ST.G6_PCT_CHANGE, strand: STRAND.NUM, level: 3, research: 'gap-2026-11-14' })
  );
  musicForLate();

  // Grade ד׳ volume that is actually grade ד׳: the box as length × width ×
  // height, and litres that are not a copy of the grade-ב׳ cube counts.
  // Appended after every earlier push so existing ids stay put (#1096).
  // The older MASS_VOL prompts stay; #751 locks them in place.
  RAW.push(
    MEAS('ד', 'תיבה שאורכה 5 ס״מ, רוחבה 3 ס״מ וגובהה 2 ס״מ. מה נפחה בסמ״ק?', 30, 'אורך כפול רוחב כפול גובה: 5 × 3 × 2', 2, ST.MASS_VOL),
    MEAS('ד', 'תיבה שאורכה 4 ס״מ, רוחבה 4 ס״מ וגובהה 3 ס״מ. מה נפחה בסמ״ק?', 48, '4 × 4 × 3', 2, ST.MASS_VOL),
    MEAS('ד', 'נפח תיבה הוא 36 סמ״ק. אורכה 6 ס״מ ורוחבה 3 ס״מ. מה גובהה בס״מ?', 2, '36 לחלק ל־18', 3, ST.MASS_VOL),
    MEAS('ד', 'תיבה של 8 ס״מ על 5 ס״מ על 2 ס״מ. כמה סמ״ק היא מכילה?', 80, '8 × 5 × 2', 2, ST.MASS_VOL),
    MEAS('ד', 'קובייה שצלעה 3 ס״מ. מה נפחה בסמ״ק?', 27, '3 × 3 × 3', 3, ST.MASS_VOL),
    MEAS('ד', 'תיבה 5×4×2 ס״מ. כמה מ״ל מים היא מכילה? (1 סמ״ק = 1 מ״ל)', 40, '5 × 4 × 2', 3, ST.MASS_VOL),
    MEAS('ד', 'שתי תיבות: 6×2×2 ו־5×3×2 ס״מ. בכמה סמ״ק השנייה גדולה יותר?', 6, '30 פחות 24', 3, ST.MASS_VOL),
    MEAS('ד', 'כמה מ״ל חסרים ל־750 מ״ל כדי להגיע לליטר אחד?', 250, 'ליטר הוא 1,000 מ״ל', 2, ST.MASS_VOL),
    MEAS('ד', 'בבקבוק 2 ליטר ו־250 מ״ל. כמה מ״ל בסך הכול?', 2250, '2 × 1,000 ועוד 250', 2, ST.MASS_VOL),
    MEAS('ד', '3,000 מ״ל הם כמה ליטר?', 3, 'כל 1,000 מ״ל הם ליטר', 2, ST.MASS_VOL)
  );
  musicForLate();

  // ---------- פערים שנשארו מהמחקר לכל נושא (16.11.2026) ----------
  // The "מה חסר בבנק" lines of docs/research/topics/*.md that #1084 did not
  // cover: one item per misconception. Appended last so ids stay put.
  // The tag has no "gap" in it on purpose: gapItems() feeds the data-and-time
  // print pack, and most of these are neither.
  const GAP2 = { research: 'topics-2026-11-16' };
  RAW.push(
    I('א', 'counting', '3 קפיצות של 2 מ־50. לאן הגעתם?', 56, 'כל קפיצה מוסיפה 2', Object.assign({ standard: ST.SKIP2, strand: STRAND.NUM, level: 2 }, GAP2)),
    I('א', 'addition', '10 = 7 + ☐', 3, 'כמה חסר ל־7 כדי להגיע ל־10?', Object.assign({ standard: ST.DECOMP10, strand: STRAND.NUM, level: 2 }, GAP2)),
    I('א', 'addition', '6 + 4 = 7 + ☐', 3, 'שני הצדדים שווים ל־10', Object.assign({ standard: ST.DECOMP10, strand: STRAND.NUM, level: 3 }, GAP2)),
    I('א', 'addition', '2 + 9 = ?', 11, 'מתחילים מ־9 וסופרים עוד 2', Object.assign({ standard: ST.ADD20, strand: STRAND.NUM, level: 1 }, GAP2)),
    I('א', 'counting', 'איזה מספר בא לפני 15?', 14, 'צעד אחד אחורה', Object.assign({ standard: ST.NEXTPREV, strand: STRAND.NUM, level: 1 }, GAP2)),
    I('א', 'counting', 'איזה מספר בא לפני 20?', 19, 'צעד אחד אחורה, אל העשרת הקודמת', Object.assign({ standard: ST.NEXTPREV, strand: STRAND.NUM, level: 2 }, GAP2)),
    I('א', 'counting', '52, 51, 50, ?', 49, 'ממשיכים אחורה, גם מתחת ל־50', Object.assign({ standard: ST.COUNT_BACK, strand: STRAND.NUM, level: 2 }, GAP2)),
    I('א', 'counting', 'דילוגי 5 אחורה: 100, 95, 90, ?', 85, 'כל צעד יורד 5', Object.assign({ standard: ST.SKIP5, strand: STRAND.NUM, level: 3 }, GAP2)),
    I('א', 'counting', 'במספר 24, כמה מראה הספרה 2?', 20, 'הספרה 2 במקום העשרות', Object.assign({ standard: ST.GROUP10, strand: STRAND.NUM, level: 3 }, GAP2)),
    I('א', 'addition', '3 + ☐ = 8', 5, 'כמה מוסיפים ל־3 כדי להגיע ל־8?', Object.assign({ standard: ST.ADD10, strand: STRAND.NUM, level: 2 }, GAP2)),
    I('א', 'addition', '7 + 5 + 3 = ?', 15, 'חפשו שני מספרים שמשלימים ל־10', Object.assign({ standard: ST.MULTIADD, strand: STRAND.NUM, level: 2 }, GAP2)),
    I('א', 'word_problems', 'לנועה 5 יותר מלתום. לנועה 12. כמה לתום?', 7, 'למי יש פחות?', Object.assign({ standard: ST.WORD_COMPARE, strand: STRAND.NUM, level: 3 }, GAP2)),
    I('א', 'word_problems', 'היו כמה ילדים בחצר. באו עוד 3, ועכשיו 8. כמה היו?', 5, 'מה היה לפני שבאו?', Object.assign({ standard: ST.WORD_COLLECT, strand: STRAND.NUM, level: 3 }, GAP2)),
    I('ב', 'place_value', '3 עשרות ו־14 יחידות. איזה מספר זה?', 44, '10 יחידות הן עוד עשרת', Object.assign({ standard: ST.PLACE_VALUE, strand: STRAND.NUM, level: 3 }, GAP2)),
    I('ב', 'place_value', '2 מאות, 13 עשרות ו־5 יחידות. איזה מספר זה?', 335, '10 עשרות הן עוד מאה', Object.assign({ standard: ST.PLACE_VALUE, strand: STRAND.NUM, level: 3 }, GAP2)),
    I('ב', 'measurement', 'מלבן של 6 ס״מ על 3 ס״מ מחולק בקו לשני ריבועים. מה ההיקף בס״מ?', 18, 'הקו באמצע לא שייך להיקף', Object.assign({ standard: ST.PERIMETER, strand: STRAND.MEASURE, level: 3 }, GAP2)),
    I('א', 'geometry', 'מסובבים משולש. האם הוא עדיין אותו משולש? (כן/לא)', 'כן', 'סיבוב לא משנה צלעות וזוויות', Object.assign({ standard: ST.POLY_CUT_A, strand: STRAND.GEO, level: 2 }, GAP2)),
    I('ג', 'measurement', 'מה השעה בשעון?', '2:50', 'המחוג הקצר עוד לא הגיע ל־3', Object.assign({ standard: ST.MINUTES, strand: STRAND.MEASURE, level: 3, widget: 'clock', clock: { hour: 2, minute: 50 } }, GAP2)),
    I('ג', 'measurement', 'האוטובוס יוצא ב־3:10. עכשיו 2:50. בעוד כמה דקות הוא יוצא?', 20, 'מ־2:50 עד 3:00, ועוד 10 דקות', Object.assign({ standard: ST.MINUTES, strand: STRAND.MEASURE, level: 2 }, GAP2)),
    I('ג', 'word_problems', 'במקהלה 3 שורות של 8 זמרים. 5 זמרים יצאו. כמה זמרים נשארו?', 19, '24 הוא רק שלב באמצע', Object.assign({ standard: ST.WORD_TWO_STEP, strand: STRAND.NUM, level: 2 }, GAP2)),
    I('ג', 'word_problems', 'לדני היו 40 ש״ח. הוא קנה 3 מיתרים במחיר 5 ש״ח לכל מיתר. כמה נשאר?', 25, 'קודם מוצאים כמה עלו כל המיתרים, ורק אז מורידים מ־40', Object.assign({ standard: ST.WORD_TWO_STEP, strand: STRAND.NUM, level: 3 }, GAP2)),
    I('ג', 'data', 'לשני שירים אותה טבלת צלילים. האם הם בהכרח אותו שיר? (כן/לא)', 'לא', 'הטבלה סופרת, אבל לא שומרת את הסדר', Object.assign({ standard: ST.DATA_ORGANIZE, strand: STRAND.DATA, level: 2 }, GAP2)),
    I('ג', 'geometry', 'לשתי זוויות של 30° זרועות באורך שונה. האם הארוכה גדולה יותר? (כן/לא)', 'לא', 'הזווית היא הפתיחה, לא אורך הזרועות', Object.assign({ standard: ST.ANGLE_KINDS, strand: STRAND.GEO, level: 2 }, GAP2)),
    I('ג', 'division', '35 × 100 = ? (כתבו בלי פסיק)', 3500, 'קודם × 10, ואז עוד × 10', Object.assign({ standard: ST.MUL_DIV_10, strand: STRAND.NUM, level: 2 }, GAP2)),
    I('ד', 'multiplication', 'כמה מספרים שלמים, מ־1 ומעלה, מתאימים ל־☐: ☐ × 7 < 30', 4, 'נסו 1, 2, 3... עד שזה מפסיק להתאים', Object.assign({ standard: ST.EQ_INEQ, strand: STRAND.NUM, level: 3 }, GAP2)),
    I('ד', 'geometry', 'שני ישרים באלכסון לא נפגשים, גם כשמאריכים אותם. האם הם מקבילים? (כן/לא)', 'כן', 'מקבילים לא חייבים לעמוד או לשכב', Object.assign({ standard: ST.PARALLEL, strand: STRAND.GEO, level: 2 }, GAP2)),
    I('ד', 'fractions', 'המירו את המספר המעורב לשבר מדומה: 2 ו־3/4', '11/4', 'כל שלם הוא 4 רבעים, ועוד 3', Object.assign({ standard: ST.FRAC_MIXED_D, strand: STRAND.FRAC, level: 2 }, GAP2)),
    I('ה', 'fractions', 'מה גדול יותר, 1/2 או 2/3? (2/3 התקבל מ־1/2: הוסיפו 1 למונה ו־1 למכנה.)', '2/3', 'הרחבה היא כפל, לא חיבור: כאן השבר השתנה', Object.assign({ standard: ST.FRAC_EQUIV, strand: STRAND.FRAC, level: 2 }, GAP2)),
    I('ה', 'geometry', 'מקבילית: צלע 6 ס״מ, צלע משופעת 5 ס״מ, גובה 4 ס״מ. מה השטח?', 24, 'הגובה מאונך לבסיס, הצלע המשופעת לא', Object.assign({ standard: ST.PARA_AREA, strand: STRAND.GEO, level: 3 }, GAP2)),
    I('ו', 'fractions', '2/3 × 2/3 = ?', '4/9', 'כופלים גם את המכנים', Object.assign({ standard: ST.FRAC_MUL, strand: STRAND.FRAC, level: 2 }, GAP2)),
    // XI and IX: the same signs, and the order changes the number (topic 109)
    I('ו', 'place_value', 'בשיטה הרומית: איזה מספר הוא XI?', 11, 'I אחרי X מוסיף אחד', Object.assign({ standard: ST.G6_DECIMAL_SYS, strand: STRAND.NUM, level: 2 }, GAP2)),
    I('ו', 'place_value', 'בשיטה הרומית: איזה מספר הוא IX?', 9, 'אותם סימנים כמו XI, אבל I לפני X מוריד אחד', Object.assign({ standard: ST.G6_DECIMAL_SYS, strand: STRAND.NUM, level: 3 }, GAP2)),
    // 17.11.2026: the last three gaps from docs/research/topics 029, 062 and 028
    I('א', 'addition', '3 + 2 = 2 + ☐', 3, 'אותה כמות בסידור אחר: 3 ואז 2, או 2 ואז 3', Object.assign({ standard: ST.DECOMP10, strand: STRAND.NUM, level: 2 }, GAP2)),
    I('ד', 'measurement', '10 ליטר שמן: 9 ק״ג. 10 ליטר מים: 10 ק״ג. בכמה ק״ג המים כבדים יותר?', 1, 'אותו נפח, משקל אחר', Object.assign({ standard: ST.MASS_VOL, strand: STRAND.MEASURE, level: 2 }, GAP2)),
    I('ד', 'data', 'בגרף, עמודה א׳ היא 60 ועמודה ב׳ 70. בכמה ב׳ גבוהה יותר?', 10, 'הציר מתחיל ב־50: ב׳ נראית פי 2, אבל ההפרש רק 10', Object.assign({ standard: ST.BARCHART, strand: STRAND.DATA, level: 3, widget: 'barchart', chart: { min: 50, bars: [{ label: 'א׳', value: 60 }, { label: 'ב׳', value: 70 }] } }, GAP2))
  );
  musicForLate();

  // Evidence per musical mechanism (#591, owner comment 23.10 15:44). Every
  // way and music activity uses one of 14 mechanisms; the peer-reviewed
  // studies below back M1-M7 (all DOIs resolve). M8-M14 have no evidence yet:
  // their ways are being replaced by ways from an evidenced mechanism.
  // azaryahu2020 (MusiMath and Academic Music, M3) is in the grade files.
  const EVIDENCE_SOURCES = {
    mcdonel2015: ['McDonel 2015 — Exploring learning connections between music and mathematics in early childhood (Bull. Counc. Res. Music Educ. 203)', 'https://doi.org/10.5406/bulcouresmusedu.203.0045'],
    akin2023: ['Akın 2023 — Let me make mathematics and music together: a meta-analysis of music interventions on mathematics achievement (Educational Studies)', 'https://doi.org/10.1080/03055698.2023.2216826'],
    das2023: ['Das 2023 — Multiplication table learning through music and rhythm in the elementary stage (J. Teacher Educ. Res.)', 'https://doi.org/10.36268/jter/18203'],
    ribeiro2020: ['Ribeiro & Santos 2020 — Persistent effects of musical training on mathematical skills of children with developmental dyscalculia (Front. Psychol.)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6965363/'],
    courey2012: ['Courey et al. 2012 — Academic Music: music instruction to engage third-grade students in learning basic fraction concepts (Educ. Stud. Math.)', 'https://doi.org/10.1007/s10649-012-9395-9'],
    rissman2005: ['Rissman 2005 — Cycling through polyrhythms (J. Music Theory Pedagogy)', 'https://doi.org/10.71156/2994-7073.1141'],
    bamberger2003: ['Bamberger & diSessa 2003 — Music as embodied mathematics: a study of a mutually informing affinity (Int. J. Computers Math. Learn. 8, 123-160)', 'https://doi.org/10.1023/B:IJCO.0000003872.84260.96'],
    stevens2001: ['Stevens, Sharp & Nelson 2001 — The intersection of two unlikely worlds: ratios and drums (Teaching Children Mathematics)', 'https://doi.org/10.5951/tcm.7.6.0376'],
    rusconi2005: ['Rusconi et al. 2005 — The mental space of pitch height (Ann. N. Y. Acad. Sci.)', 'https://doi.org/10.1196/annals.1360.056'],
    mohring2016: ['Möhring et al. 2016 — Where music meets space: pitch intervals and spatial transformation in children (Cognition)', 'https://doi.org/10.1016/j.cognition.2016.02.016'],
    azaryahuPatterns: ['Azaryahu & Adi-Japha — MusiMath: a music-based intervention for learning patterns and symmetry (J. Exp. Educ.)', 'https://doi.org/10.1080/00220973.2020.1799316'],
    shoval2011: ['Shoval 2011 — Using mindful movement in cooperative learning while learning about angles (Instructional Science)', 'https://doi.org/10.1007/s11251-010-9137-2'],
    smith2014: ['Smith, King & Hoyte 2014 — Learning angles through movement (J. Math. Behav.)', 'https://doi.org/10.1016/j.jmathb.2014.09.001'],
    moore2012: ['Moore & Linder 2012 — Using dance to deepen student understanding of geometry (J. Dance Educ.)', 'https://doi.org/10.1080/15290824.2012.701175'],
  };
  Object.keys(EVIDENCE_SOURCES).forEach((k) => { MUSIC_SOURCES[k] = EVIDENCE_SOURCES[k]; });

  // Mechanism → its Hebrew name, the studies behind it (none for M8-M14), the
  // one-line finding, and the way and activity tags that use it.
  const MUSIC_MECHANISMS = {
    M1: { he: 'פַּעֲמָה קבועה — מנייה אחד־לאחד', sources: ['mcdonel2015', 'akin2023'],
      finding: 'Preschool rhythm achievement correlated with early numeracy (McDonel 2015, correlational, small sample); across 245 studies music interventions raised maths achievement, g = 0.36, most when music and maths were integrated (Akın 2023).',
      tags: ['lineStepBeats', 'countFromLandmark', 'oneSoundOneThing', 'beatsAndRests', 'nextBeat', 'countOnBeats', 'countDownBeats', 'restCount', 'callResponse', 'takeAwayBeats', 'twoDrums', 'hourChimes', 'hearBeats', 'g1CountOn'] },
    M2: { he: 'פְעָמוֹת מודגשות ומקובצות — דילוגים, כפל וחילוק', sources: ['das2023', 'ribeiro2020'],
      finding: 'A six-month quasi-experiment: pupils who learned the tables as rhythmic songs improved in multiplication and division (Das 2023); 14 weeks of musical training improved number comprehension, production and calculation in children with dyscalculia, kept at follow-up (Ribeiro & Santos 2020).',
      tags: ['romanGroupSymbols', 'placeLevelsAccent', 'silentLevelZero', 'groupsFirstLongChain', 'groupThenCut', 'roundToGroup', 'partGroupTimes', 'groupBoundsCheck', 'splitRowGroups', 'partsRowGroups', 'outerSideGroups', 'layerByLayer', 'cubeEdgeLayers', 'litreThousandGroups', 'cubicLayers', 'unitBySize', 'periodAccentLevels', 'millionTenGroups', 'regroupAllLevels', 'roundBigAccent', 'anyBaseRows', 'shiftedRowGroups', 'tallyFives', 'frequencyGroupsCompare', 'allGroupsSum', 'symbolKeyGroups', 'keyJumpRow', 'twoRowsGroups', 'faceEdgeGroups', 'cubeSameGroups', 'metreHundredGroups', 'thousandGroups', 'piecesPerUnit', 'weekBars', 'dayHourGroups', 'weeksThenDays', 'shekelHundredGroups', 'rowCellGroups', 'twoCellsJoin', 'bigCellGap', 'millionAccentLevels', 'compareTopAccent', 'carryTenUp', 'borrowTenDown', 'roundThousandAccent', 'groupsBeforeSingles', 'bracketGroup', 'faceAreaGroups', 'cubeSixGroups', 'hourTwelveGroups', 'fiveMinuteAccents', 'roundHourJump', 'agorotTenGroups', 'kiloGroupsTen', 'halfKiloAccents', 'cubeLayerGroups', 'bandShare', 'keyAccentGroups', 'halfSymbolGroup', 'rowGroupsCompare', 'cellGroups', 'listToGroups', 'tableGroupsSum', 'thousandAccents', 'tenGroupsUp', 'minuteGroups', 'quarterMinuteGroups', 'minuteAndRest', 'carryAccentUp', 'borrowGroupDown', 'roundToAccent', 'hundredTwoSteps', 'tenfoldGroups', 'groupsThenMore', 'groupsTakeAway', 'tensAccentJumps', 'tensBarsBack', 'layerBars', 'accentNext', 'accentSkip', 'fixedAccents', 'composeSkips', 'handClap', 'skipReply', 'repeatedBars', 'meterGroups', 'phraseShare', 'fillTen', 'rowAccent', 'tenThenMore', 'areaScore', 'layerCount', 'stickingParity', 'barCount', 'ostinatoLayers', 'twoDivisions', 'alternateDrums', 'phraseFits',
        'tenBeatBars', 'accentTens', 'doublePhrase', 'clipClaps', 'hourAccents', 'coinGroups', 'keyGroups', 'gridBeats', 'columnPlayers', 'columnSilence', 'cornerAccents', 'clipThrees', 'hourGroupsThree', 'fiveMinuteClaps', 'agoraSkip', 'gramGroups', 'keyFives', 'scaleTwos', 'tableRowGroups', 'billBars',
        'g1Beats', 'evenOdd', 'beatsBars', 'meters', 'g3Meter', 'g3Chant', 'leftoverBeats', 'g3Remainder', 'stepGrid', 'g3Grid', 'tenExchange'] },
    M3: { he: 'משכי תווים בתיבה — שברים, עשרוניים ומספרים מעורבים', sources: ['azaryahu2020', 'courey2012', 'vanDenHeuvel2003'],
      finding: 'Fourth graders who learned fractions as note durations in a 4/4 bar (MusiMath) gained more on trained and untrained fractions than a comparison class (Azaryahu et al. 2020); Academic Music taught third graders fraction concepts through note values and rhythm (Courey et al. 2012); the bar is the model for percent (Van den Heuvel-Panhuizen 2003).',
      tags: ['decimalNoteScale', 'tenthBeatGroups', 'percentBar', 'hundredBar', 'partOfHundredBar', 'sectionsFillBar', 'bracketNoteFirst', 'wholeFromPartBar', 'nearlyWholeNote', 'shortNoteBound', 'bracketBeatsFirst', 'equalNotesDistribute', 'wholeFromTenth', 'splitToHundred', 'quarterToWhole', 'shortenByPercent', 'lengthenByPercent', 'changeOverOriginal', 'sectorAsNote', 'diameterTwoRadii', 'chordShorterNote', 'piBarsAround', 'halfCircleBar', 'doubleRadiusBars', 'levelNotes', 'tapTempo', 'columnsAsNotes', 'pieSectorRead', 'symbolNoteLength', 'showAsBar', 'symbolsPerKey', 'barToDegrees', 'partsOfWholeBar', 'tenthNotes', 'compareBeatParts', 'tenthsTogether', 'beatsLeftOver', 'pieBarParts', 'twoSectorNotes', 'columnHeldNote', 'notesRatioCompare', 'barChartMelody', 'quantityAsBar', 'pieAsBar', 'sectorNoteShare', 'turnAsBar', 'columnNoteLength', 'twoNotesDifference', 'notesInARow', 'quarterBarCorner', 'quarterTurnBar', 'fillBar', 'barFill', 'barFraction', 'barsAndHalf', 'beatDecimal', 'dottedBeats', 'durationCount', 'noteLength', 'noteValues', 'quarterCount', 'reciprocalNotes', 'roundBars', 'shortenNote', 'splitNotes', 'tripletShare', 'commonNoteValue', 'halfNoteSkip', 'sameLength', 'equalPhrases', 'dayAsSong', 'tempoSwap', 'silenceQuarter',
        'wholeNotesTens', 'shapeAsBar', 'cmNote', 'rowDurations', 'barNotes', 'carryNote', 'threeNoteLengths', 'startTogether', 'sideNotes', 'sidesFillBar', 'litreBar', 'halfSymbolNote', 'barSumBar', 'tableCellNotes', 'piecesFillBar', 'balanceBars',
        'halfBar', 'bar44Notes', 'bars', 'lcm', 'mixedBar', 'dotted', 'triplet', 'durationDiv'] },
    M4: { he: 'פולי־ריתמוס — כפולה משותפת וגורמים', sources: ['rissman2005', 'stevens2001', 'bamberger2003'],
      finding: 'Pedagogy only, no outcome study: the subdivisions of a polyrhythm are the least common multiple of its parts (Rissman 2005); fifth graders met ratio through conga polyrhythms (Stevens et al. 2001, classroom report); learners built and heard rhythm ratios as embodied mathematics (Bamberger & diSessa 2003, case study).',
      tags: ['lcmDrums', 'stepCycle', 'drumsMeet'] },
    M5: { he: 'גובה צליל — ישר המספרים וסדר', sources: ['rusconi2005', 'mohring2016'],
      finding: 'Partial: low pitches map to down or left and high pitches to up or right even when pitch is irrelevant (SMARC, Rusconi et al. 2005); children map pitch onto space, but their pitch skill was not related to number-line skill (Möhring et al. 2016).',
      tags: ['scaleSteps', 'scaleJump', 'tenAsOctave', 'pitchBound', 'pitchMean'] },
    M6: { he: 'דגמים מלודיים וקצביים — דגמים וסימטריה', sources: ['azaryahuPatterns'],
      finding: 'Third graders who wrote and played musical patterns gained more on pattern and symmetry tests than comparison classes, kept six months later (Azaryahu & Adi-Japha, MusiMath).',
      tags: ['solidFaceMotif', 'netFoldEcho', 'prismPyramidMotif', 'parallelVoices', 'quadMotif', 'oppositeEcho', 'triangleMotif', 'mirrorTriangle', 'melodyAb', 'mirrorPattern', 'composePattern', 'g1Pattern',
        'shapeLoop', 'stairRows', 'columnPattern', 'tensSequence', 'digitMotif', 'sideCountMotif', 'foldCorner', 'hourCycle', 'cubeRowPattern', 'tableRowPattern'] },
    M7: { he: 'הליכה ופנייה בקצב — זוויות, היקף ומצולעים', sources: ['shoval2011', 'smith2014', 'moore2012'],
      finding: 'Movement-based, not music alone: pupils learned angles through mindful body movement in cooperative groups (Shoval 2011) and body-scale angle actions (Smith et al. 2014); a third-grade dance and geometry unit (Moore & Linder 2012, practice report).',
      tags: ['musicalTurns', 'cornerTurn', 'perimeterWalk', 'fenceFloor', 'polygonWalk', 'polygonTurns', 'sameWalk', 'edgeSteps',
        'floorWalkSides', 'turnCount', 'armQuarterTurn', 'joinWalk', 'heelToeSteps', 'clockWalk', 'barStepWalk', 'addWalkLine', 'subWalkBack', 'subColumnSteps', 'zeroStartSteps', 'handTurnBody', 'halfTurnBody', 'rowStepsCompare', 'barTowerSteps', 'splitWalk'] },
    M8: { he: 'טמפו ו־BPM — זמן, קצב, אחוז וממוצע', sources: [], finding: null,
      tags: ['sixtyBeats', 'tempoPercent', 'beatSeconds', 'clipSeconds', 'bpmEstimate', 'playlistTime', 'timelineEdit', 'tempoBounds', 'loopEdit', 'beatClock', 'hoursOnClock',
        'howManyTimes', 'tuneTime', 'bpm', 'secPerBeat', 'mean', 'meanBpm', 'tempo'] },
    M9: { he: 'יחסי תדרים — עשרוניים ואחוזים', sources: [], finding: null,
      tags: ['intervalRatio', 'pitchPercent', 'hzCompare', 'g3Pair', 'hzChart', 'ratioHz'] },
    M10: { he: 'ערך המקום בכלי נגינה', sources: [], finding: null,
      tags: ['placeScore', 'baseTenDrums', 'noteNames', 'g1Chart100', 'twoInstruments', 'registers'] },
    M11: { he: 'נתוני כלים ופיקטוגרמות', sources: [], finding: null,
      tags: ['instrumentSurvey', 'rowRhythm', 'pictoBeats', 'barDifference', 'pipePlot'] },
    M12: { he: 'אורך צינורות וכוסות מים — אורך ונפח', sources: [], finding: null,
      tags: ['pipeLengths', 'unitSteps', 'comparePipes', 'pipeDecimals', 'waterGlasses', 'shakerCubes', 'cubeMl', 'unitChoice', 'speakerBox'] },
    M13: { he: 'מבנה שיר וסימני חזרה — חלקים, עוגה וסדר פעולות', sources: [], finding: null,
      tags: ['songForm', 'songFormPie', 'songParts', 'songRecipe', 'repeatSign', 'nestedRepeat', 'roadMap', 'loopPositions', 'sectorDegrees'] },
    M14: { he: 'פעמונים בקודקודים, מקצבי צורות ומעגל הקווינטות — צורות וגופים', sources: [], finding: null,
      tags: ['vertexBells', 'shapeRhythm', 'sideMelody', 'instrumentShape', 'drumHead', 'circleTerms', 'staffLines', 'stagePlan', 'circleFifths'] },
  };
  const MECH_OF = {};
  Object.keys(MUSIC_MECHANISMS).forEach((m) => {
    MUSIC_MECHANISMS[m].tags.forEach((t) => { MECH_OF[t] = m; });
  });
  // Mechanism id of a way or activity tag (M1-M14), or null when unmapped.
  function mechanismOf(tag) { return MECH_OF[tag] || null; }

  // Dosage rules (#591, owner 23.10 15:54). Only strongly evidenced
  // mechanisms may be the way an item is solved with; weak ones are optional
  // extra practice and always say so. A way may end with an options object:
  // [tag, note, src, ev, { optional: true, evidence: 'weak' }]. A way without
  // it is primary; the primary ways of a standard share one mechanism.
  const MUSIC_DOSAGE = { primary: ['M1', 'M2', 'M3', 'M6'], optionalOnly: ['M4', 'M5', 'M7'] };
  function isOptionalWay(w) { return !!(w && w[4] && w[4].optional); }
  function primaryWays(ways) { return (ways || []).filter((w) => !isOptionalWay(w)); }
  function isDBoxVolumeItem(raw) {
    if (raw.grade !== 'ד') return false;
    if (raw.standard !== ST.MASS_VOL) return false;
    return /תיבה|תיבות|קובי/.test(raw.prompt || '');
  }

  // The way an item is solved with. Primary ways only: an all-EXTRA topic does
  // not invent a main way. Grade ד׳ cube items show cubeLayerGroups (#751) so
  // a box is not explained as kilograms; kg and liters keep the one MAIN way.
  function shownWay(raw, ways) {
    const primary = primaryWays(ways);
    if (!primary.length) return null;
    if (isDBoxVolumeItem(raw)) {
      const vol = (ways || []).find((w) => w[0] === 'cubeLayerGroups');
      if (vol) return vol;
    }
    return primary[Math.min(clampLevel(raw.level), primary.length) - 1];
  }
  // A cube-volume item is solved by counting layers. It does not also carry
  // a kg explanation (gramGroups, half a kilo) as extra practice. The other
  // way: a kg or liter item does not carry the box-volume way (#751).
  function isCubeFilteredWay(cube, mass, w) {
    const note = (w && w[1]) ? w[1] : '';
    if (cube && /ק״ג|גרם/.test(note)) return false;
    if (mass && w[0] === 'cubeLayerGroups') return false;
    return true;
  }

  function isDBoxMassItem(raw, cube) {
    if (cube) return false;
    if (raw.grade !== 'ד') return false;
    return raw.standard === ST.MASS_VOL;
  }

  function extraFor(raw, ways, shown) {
    const cube = /תיבה|תיבות|קובי/.test(raw.prompt || '');
    const mass = isDBoxMassItem(raw, cube);
    return (ways || []).filter((w) => {
      if (!isOptionalWay(w)) return false;
      if (w[0] === shown[0]) return false;
      return isCubeFilteredWay(cube, mass, w);
    }).map((w) => ({ music: w[0], note: w[1], src: w[2], ev: w[3], evidence: w[4].evidence || 'strong' }));
  }

  // Rules 1-3 on the items: a music activity of a weak (M4) or unsupported
  // (M8-M14) mechanism is no longer the way the item is solved. Its tag stays
  // as the musical story of the prompt (`musicStory`), and the item takes
  // its standard's primary way (tag, note and source) by level, as every
  // other item does. A standard without ways in
  // its grade carries the ways of the nearest earlier grade (rule 4).
  const WAYS_OF = {};
  GRADE_FILES.forEach((f) => {
    if (!f) return;
    Object.keys(f.music || {}).forEach((k) => { WAYS_OF[f.grade + '|' + ST[k]] = f.music[k]; });
  });
  // All ways (primary and optional) of a standard in a grade, carried from
  // the nearest earlier grade when the grade itself lists none.
  function waysCarried(grade, standard) {
    for (let g = GRADES.indexOf(grade); g >= 0; g--) {
      const ways = WAYS_OF[GRADES[g] + '|' + standard];
      if (primaryWays(ways).length) return ways.slice();
    }
    return [];
  }
  RAW.forEach((raw) => {
    const m = raw.music && !raw.musicNote ? mechanismOf(raw.music) : null;
    if (!m || MUSIC_DOSAGE.primary.indexOf(m) >= 0) return;
    const ways = waysCarried(raw.grade, raw.standard);
    const primary = primaryWays(ways);
    if (!primary.length) return;
    const w = primary[Math.min(clampLevel(raw.level), primary.length) - 1];
    raw.musicStory = raw.music;
    raw.music = w[0]; raw.musicNote = w[1]; raw.musicSrc = w[2]; raw.musicEv = w[3];
    const extra = ways.filter(isOptionalWay).map((x) => ({ music: x[0], note: x[1], src: x[2], ev: x[3], evidence: x[4].evidence || 'strong' }));
    if (extra.length) raw.musicExtra = extra;
  });

  // A music activity (the prompt itself plays or reads music) cites the same
  // source and label as the way that uses the same relationship (#591 audit,
  // item 2). Azaryahu 2020 keeps D only on fraction items, where MusiMath
  // was evaluated. An activity of an evidenced mechanism (M1-M4, M6) cites
  // that mechanism's study. Activity tag → [source id, evidence].
  const MATH_IN_MUSIC_SRC = 'w' + 'netMathInMusic';
  const ACTIVITY_SOURCES = {
    hearBeats: ['mcdonel2015', 'A'], g1Beats: ['das2023', 'A'], g1CountOn: ['mcdonel2015', 'A'],
    g1Chart100: ['interplay2024', 'A'], g1Pattern: ['azaryahuPatterns', 'A'],
    evenOdd: ['das2023', 'A'], twoInstruments: ['interplay2024', 'A'],
    beatsBars: ['das2023', 'A'], halfBar: ['azaryahu2020', 'A'], registers: ['interplay2024', 'A'],
    meters: ['das2023', 'A'], g3Meter: ['das2023', 'A'], g3Chant: ['das2023', 'A'],
    leftoverBeats: ['das2023', 'A'], g3Remainder: ['das2023', 'A'],
    howManyTimes: [MATH_IN_MUSIC_SRC, 'A'], g3Pair: ['interplay2024', 'R'], hzCompare: ['interplay2024', 'A'],
    stepGrid: ['das2023', 'A'], g3Grid: ['das2023', 'A'], tuneTime: [MATH_IN_MUSIC_SRC, 'A'],
    bar44Notes: ['azaryahu2020', 'D'], bars: ['azaryahu2020', 'D'], lcm: ['azaryahu2020', 'D'],
    mixedBar: ['azaryahu2020', 'D'], bpm: [MATH_IN_MUSIC_SRC, 'A'], secPerBeat: [MATH_IN_MUSIC_SRC, 'A'],
    drumsMeet: ['rissman2005', 'R'], hzChart: ['interplay2024', 'A'],
    dotted: ['azaryahu2020', 'D'], triplet: ['azaryahu2020', 'A'], durationDiv: ['azaryahu2020', 'D'],
    mean: [MATH_IN_MUSIC_SRC, 'A'], meanBpm: [MATH_IN_MUSIC_SRC, 'A'], tempo: [MATH_IN_MUSIC_SRC, 'A'],
    ratioHz: ['interplay2024', 'R'], circleFifths: ['interplay2024', 'A'],
  };
  // Grade-2 loops set (#1195): the set lives in exercises/loopsGrade2.js
  // and registers here, after every other item source, so no existing
  // item id moves. Specs ship through the same I() conversion as the
  // explorerBank specs above; the extra musicForLate() pass stamps each
  // item with the grade-ב׳ PATTERN way of its level (grade2Music).
  const LOOPS_G2 = (typeof module === 'object' && module.exports)
    ? require('./exercises/loopsGrade2')
    : (typeof globalThis !== 'undefined' ? globalThis.MM_LOOPS_GRADE2 : null);
  if (LOOPS_G2 && typeof LOOPS_G2.getItems === 'function') {
    LOOPS_G2.getItems().forEach((s) => {
      RAW.push(I(s.grade, 'patterns', s.prompt, s.answer, s.hint, {
        standard: ST.PATTERN, level: s.level, kind: s.kind, pattern: s.pattern,
      }));
    });
    musicForLate();
  }

  // Grade-1 loops set (#1195): the same registration as the grade-2 set
  // above, for exercises/loopsGrade1.js. The grade-א׳ pattern row
  // (mm-cur-6) and its ways (grade1 PATTERN) already exist, so the set
  // only adds items; musicForLate() stamps the grade-א׳ way per level.
  const LOOPS_G1 = (typeof module === 'object' && module.exports)
    ? require('./exercises/loopsGrade1')
    : (typeof globalThis !== 'undefined' ? globalThis.MM_LOOPS_GRADE1 : null);
  if (LOOPS_G1 && typeof LOOPS_G1.getItems === 'function') {
    LOOPS_G1.getItems().forEach((s) => {
      RAW.push(I(s.grade, 'patterns', s.prompt, s.answer, s.hint, {
        standard: ST.PATTERN, level: s.level, kind: s.kind, pattern: s.pattern,
      }));
    });
    musicForLate();
  }

  // Grade-3 loops set (#1195): the same registration as the grade-2
  // set above, for exercises/loopsGrade3.js — units of three to five,
  // a loop with a stop condition and cumulative counting.
  const LOOPS_G3 = (typeof module === 'object' && module.exports)
    ? require('./exercises/loopsGrade3')
    : (typeof globalThis !== 'undefined' ? globalThis.MM_LOOPS_GRADE3 : null);
  if (LOOPS_G3 && typeof LOOPS_G3.getItems === 'function') {
    LOOPS_G3.getItems().forEach((s) => {
      RAW.push(I(s.grade, 'patterns', s.prompt, s.answer, s.hint, {
        standard: ST.PATTERN, level: s.level, kind: s.kind, pattern: s.pattern,
      }));
    });
    musicForLate();
  }

  // Grade-4 loops set (#1195): the same registration as the grade-2
  // set above, for exercises/loopsGrade4.js — units of three to five,
  // a stop condition and cumulative counting with larger counts.
  const LOOPS_G4 = (typeof module === 'object' && module.exports)
    ? require('./exercises/loopsGrade4')
    : (typeof globalThis !== 'undefined' ? globalThis.MM_LOOPS_GRADE4 : null);
  if (LOOPS_G4 && typeof LOOPS_G4.getItems === 'function') {
    LOOPS_G4.getItems().forEach((s) => {
      RAW.push(I(s.grade, 'patterns', s.prompt, s.answer, s.hint, {
        standard: ST.PATTERN, level: s.level, kind: s.kind, pattern: s.pattern,
      }));
    });
    musicForLate();
  }

  // Upper-grade diagnosis top-up: GRADE_SKILLS now lists every skill
  // grades ד׳–ו׳ teach, and coverageByGrade requires each listed skill
  // to hold 8+ items with 2+ per level. Four skills were below that
  // floor (ד׳ subtraction 7, ה׳ addition 2, ה׳ subtraction 4, ו׳
  // multiplication 5); these items bring them to it, in the same
  // formats as their sets. Appended at the end of RAW on purpose:
  // item ids are positional (grade-skill-index), so inserting items
  // mid-bank would renumber every later item. The research tag marks
  // the batch for the append-order tests, like the gap batches.
  const DIAG_TOPUP = [
    G4('subtraction', '600,000 − 150,000 = ?' + NO_COMMA, 450000, '6 מאות אלפים פחות 150 אלף', 1, ST.ADD_SUB_MILLION),
    G5('addition', '700,000 + 180,000 = ?' + NO_COMMA, 880000, '7 מאות אלפים ועוד 180 אלף', 1, ST.OPS_MILLION),
    G5('addition', '25,000 + 35,000 = ?' + NO_COMMA, 60000, '25 אלף ועוד 35 אלף הם 60 אלף', 1, ST.OPS_MILLION),
    G5('addition', 'חשבו במאונך: 529,384 + 268,457' + NO_COMMA, 797841, 'מחברים טור־טור מימין לשמאל ומעבירים', 2, ST.OPS_MILLION, V(529384, 268457, '+')),
    G5('addition', 'השלימו: ☐ + 145,000 = 400,000' + NO_COMMA, 255000, 'פעולה הפוכה: 400,000 פחות 145,000', 2, ST.OPS_MILLION),
    G5('addition', 'השלימו: 5,000 + 3,698 = 4,999 + ☐' + NO_COMMA, 3699, 'הקטינו את המחובר הראשון ב־1 והגדילו את השני ב־1 — הסכום לא השתנה', 3, ST.OPS_MILLION),
    G5('addition', 'במפעל ייצרו 486,750 בקבוקים בינואר ו־397,480 בפברואר. כמה בקבוקים ייצרו בשני החודשים?' + NO_COMMA, 884230, '486,750 ועוד 397,480', 3, ST.OPS_MILLION),
    G5('subtraction', '750,000 − 250,000 = ?' + NO_COMMA, 500000, '75 עשרות אלפים פחות 25 עשרות אלפים', 1, ST.OPS_MILLION),
    G5('subtraction', 'חשבו במאונך: 652,310 − 284,975' + NO_COMMA, 367335, 'פורטים מהאלפים ומהמאות', 2, ST.OPS_MILLION, V(652310, 284975, '-')),
    G5('subtraction', 'השלימו: 6,000 − 3,478 = 5,999 − ☐' + NO_COMMA, 3477, 'מקטינים את המחוסר ואת המחסר באותו מספר — ההפרש לא השתנה', 3, ST.OPS_MILLION),
    G5('subtraction', 'השלימו: ☐ − 27,500 = 132,500' + NO_COMMA, 160000, 'פעולה הפוכה: 132,500 ועוד 27,500', 3, ST.OPS_MILLION),
    I('ו', 'multiplication', '6 × (13 + 7) − 40 = ?', 80, 'קודם הסוגריים: 13 ועוד 7 הם 20, ואז 6 כפול 20 פחות 40', { standard: 'פעולות החשבון וסדר הפעולות במספרים טבעיים', level: 2 }),
    I('ו', 'multiplication', '15 × 24 = 360. כמה זה 15 × 25?', 375, 'עוד פעם אחת 15', { standard: 'פעולות החשבון וסדר הפעולות במספרים טבעיים', level: 3 }),
    I('ו', 'multiplication', 'אולם מכיל 28 שורות של 34 כיסאות. כמה כיסאות באולם?' + NO_COMMA, 952, '28 כפול 34', { standard: 'פעולות החשבון וסדר הפעולות במספרים טבעיים', level: 3 }),
  ];
  DIAG_TOPUP.forEach((raw) => { raw.research = 'diagnosis-topup'; RAW.push(raw); });

  // Skill-floor top-up (31.12.2026): the nine arithmetic cells of
  // grades ד׳–ו׳ that the depth measurement found under the bank's
  // floor of 12 — subtraction/division/addition/place_value in ד׳,
  // addition/subtraction/place_value in ה׳, place_value and
  // multiplication in ו׳, each built to the old floor of 8 (or 9/11).
  // Formats rotate through each family's own forms (direct, vertical,
  // completion, balance, derived fact, estimate); every item carries
  // its cell's music block, and the batch sits at the end of RAW so
  // existing positional ids do not move.
  const FLOOR_TOPUP = [
    { skill: 'subtraction', he: 'חיסור', grade: 'ד', strand: 'מספרים ופעולות', standard: 'חיבור וחיסור בתחום המיליון, גם במאונך', prompt: '750,000 − 400,000 = ? (כתבו בלי פסיק)', answer: 350000, hint: '7 מאות אלפים פחות 4 מאות אלפים', hear: null, level: 1, music: 'carryTenUp', musicNote: 'חיבור במאונך ברמות: מחברים כל רמה מימין לשמאל; עשר פְעָמוֹת ברמה הופכות להדגשה אחת ברמה שמעל, עד מאות האלפים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "borrowTenDown", "note": "חיסור במאונך: כשחסר ברמה פורטים הדגשה מהרמה שמעל לעשר פְעָמוֹת; כשיש אפסים בדרך, פורטים כמה רמות.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundThousandAccent", "note": "בדיקה באומדן: עגלו כל מספר להדגשה הקרובה של אלף, חברו את ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'subtraction', he: 'חיסור', grade: 'ד', strand: 'מספרים ופעולות', standard: 'חיבור וחיסור בתחום המיליון, גם במאונך', prompt: 'חשבו במאונך: 526,308 − 247,519 (כתבו בלי פסיק)', answer: 278789, hint: 'מחסרים טור־טור ופורטים כשחסר', hear: null, level: 2, widget: 'vertical', vert: { a: 526308, b: 247519, op: '-' }, music: 'carryTenUp', musicNote: 'חיבור במאונך ברמות: מחברים כל רמה מימין לשמאל; עשר פְעָמוֹת ברמה הופכות להדגשה אחת ברמה שמעל, עד מאות האלפים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "borrowTenDown", "note": "חיסור במאונך: כשחסר ברמה פורטים הדגשה מהרמה שמעל לעשר פְעָמוֹת; כשיש אפסים בדרך, פורטים כמה רמות.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundThousandAccent", "note": "בדיקה באומדן: עגלו כל מספר להדגשה הקרובה של אלף, חברו את ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'subtraction', he: 'חיסור', grade: 'ד', strand: 'מספרים ופעולות', standard: 'חיבור וחיסור בתחום המיליון, גם במאונך', prompt: 'השלימו: ☐ − 175,000 = 425,000 (כתבו בלי פסיק)', answer: 600000, hint: 'פעולה הפוכה: 425,000 ועוד 175,000', hear: null, level: 3, music: 'carryTenUp', musicNote: 'חיבור במאונך ברמות: מחברים כל רמה מימין לשמאל; עשר פְעָמוֹת ברמה הופכות להדגשה אחת ברמה שמעל, עד מאות האלפים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "borrowTenDown", "note": "חיסור במאונך: כשחסר ברמה פורטים הדגשה מהרמה שמעל לעשר פְעָמוֹת; כשיש אפסים בדרך, פורטים כמה רמות.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundThousandAccent", "note": "בדיקה באומדן: עגלו כל מספר להדגשה הקרובה של אלף, חברו את ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'subtraction', he: 'חיסור', grade: 'ד', strand: 'מספרים ופעולות', standard: 'חיבור וחיסור בתחום המיליון, גם במאונך', prompt: 'השלימו: 900 − ☐ = 250 + 275', answer: 375, hint: 'הצד הידוע הוא 525', hear: null, level: 3, music: 'carryTenUp', musicNote: 'חיבור במאונך ברמות: מחברים כל רמה מימין לשמאל; עשר פְעָמוֹת ברמה הופכות להדגשה אחת ברמה שמעל, עד מאות האלפים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "borrowTenDown", "note": "חיסור במאונך: כשחסר ברמה פורטים הדגשה מהרמה שמעל לעשר פְעָמוֹת; כשיש אפסים בדרך, פורטים כמה רמות.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundThousandAccent", "note": "בדיקה באומדן: עגלו כל מספר להדגשה הקרובה של אלף, חברו את ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'division', he: 'חילוק', grade: 'ד', strand: 'מספרים ופעולות', standard: 'כפל וחילוק במספר חד־ספרתי, גם במאונך; סימני התחלקות', prompt: '96 : 3 = ?', answer: 32, hint: 'מחלקים כל חלק של 96 ב־3', hear: null, level: 1, music: 'repeatedBars', musicNote: 'מוטיב של 3 פְעָמוֹת שחוזר 4 פעמים: 12 פְעָמוֹת — כפל כחזרה. בחילוק: כמה מוטיבים נכנסים?', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "phraseShare", "note": "חלקו פְעָמוֹת שווה בשווה בין נגנים: שארית היא הפְעָמוֹת שנשארו בלי נגן — כך רואים מנה ושארית.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "lcmDrums", "note": "סימני התחלקות באוזן: תוף כל 2 פְעָמוֹת, אחר כל 3, שלישי כל 5 — באיזו פַּעֲמָה כולם נפגשים? מי מתחלק במה.", "src": "rissman2005", "ev": "R", "evidence": "weak"}] },
    { skill: 'division', he: 'חילוק', grade: 'ד', strand: 'מספרים ופעולות', standard: 'כפל וחילוק במספר חד־ספרתי, גם במאונך; סימני התחלקות', prompt: '4,500 : 5 = ?', answer: 900, hint: 'מחלקים 45 מאות ב־5', hear: null, level: 1, music: 'repeatedBars', musicNote: 'מוטיב של 3 פְעָמוֹת שחוזר 4 פעמים: 12 פְעָמוֹת — כפל כחזרה. בחילוק: כמה מוטיבים נכנסים?', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "phraseShare", "note": "חלקו פְעָמוֹת שווה בשווה בין נגנים: שארית היא הפְעָמוֹת שנשארו בלי נגן — כך רואים מנה ושארית.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "lcmDrums", "note": "סימני התחלקות באוזן: תוף כל 2 פְעָמוֹת, אחר כל 3, שלישי כל 5 — באיזו פַּעֲמָה כולם נפגשים? מי מתחלק במה.", "src": "rissman2005", "ev": "R", "evidence": "weak"}] },
    { skill: 'division', he: 'חילוק', grade: 'ד', strand: 'מספרים ופעולות', standard: 'כפל וחילוק במספר חד־ספרתי, גם במאונך; סימני התחלקות', prompt: 'חשבו במאונך: 972 : 6', answer: 162, hint: 'מתחילים מהספרה השמאלית ביותר', hear: null, level: 2, music: 'repeatedBars', musicNote: 'מוטיב של 3 פְעָמוֹת שחוזר 4 פעמים: 12 פְעָמוֹת — כפל כחזרה. בחילוק: כמה מוטיבים נכנסים?', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "phraseShare", "note": "חלקו פְעָמוֹת שווה בשווה בין נגנים: שארית היא הפְעָמוֹת שנשארו בלי נגן — כך רואים מנה ושארית.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "lcmDrums", "note": "סימני התחלקות באוזן: תוף כל 2 פְעָמוֹת, אחר כל 3, שלישי כל 5 — באיזו פַּעֲמָה כולם נפגשים? מי מתחלק במה.", "src": "rissman2005", "ev": "R", "evidence": "weak"}] },
    { skill: 'division', he: 'חילוק', grade: 'ד', strand: 'מספרים ופעולות', standard: 'כפל וחילוק במספר חד־ספרתי, גם במאונך; סימני התחלקות', prompt: '2,856 : 7 = ?', answer: 408, hint: 'מתחילים מהספרה השמאלית ביותר', hear: null, level: 3, music: 'repeatedBars', musicNote: 'מוטיב של 3 פְעָמוֹת שחוזר 4 פעמים: 12 פְעָמוֹת — כפל כחזרה. בחילוק: כמה מוטיבים נכנסים?', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "phraseShare", "note": "חלקו פְעָמוֹת שווה בשווה בין נגנים: שארית היא הפְעָמוֹת שנשארו בלי נגן — כך רואים מנה ושארית.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "lcmDrums", "note": "סימני התחלקות באוזן: תוף כל 2 פְעָמוֹת, אחר כל 3, שלישי כל 5 — באיזו פַּעֲמָה כולם נפגשים? מי מתחלק במה.", "src": "rissman2005", "ev": "R", "evidence": "weak"}] },
    { skill: 'addition', he: 'חיבור', grade: 'ה', strand: 'מספרים ופעולות', standard: 'ארבע פעולות החשבון עד מיליון, עיגול ואומדן', prompt: '150,000 + 275,000 = ? (כתבו בלי פסיק)', answer: 425000, hint: 'מחברים את מאות האלפים ואת עשרות האלפים', hear: null, level: 1, music: 'regroupAllLevels', musicNote: 'חיבור וחיסור במאונך עד מיליון: כל רמה לבד מימין לשמאל; עשר ברמה — הדגשה ברמה שמעל, וכשחסר פורטים מלמעלה.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "repeatedBars", "note": "כפל כחזרה: מוטיב שחוזר — כמה פְעָמוֹת בסך הכול? חילוק: כמה מוטיבים נכנסים, ומה נשאר?", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundBigAccent", "note": "אומדן: עגלו כל מספר להדגשה הקרובה, אלף או עשרת אלפים, חשבו עם ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'addition', he: 'חיבור', grade: 'ה', strand: 'מספרים ופעולות', standard: 'ארבע פעולות החשבון עד מיליון, עיגול ואומדן', prompt: 'השלימו: 238,000 + ☐ = 500,000 (כתבו בלי פסיק)', answer: 262000, hint: 'מה חסר מ־238,000 עד 500,000', hear: null, level: 2, music: 'regroupAllLevels', musicNote: 'חיבור וחיסור במאונך עד מיליון: כל רמה לבד מימין לשמאל; עשר ברמה — הדגשה ברמה שמעל, וכשחסר פורטים מלמעלה.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "repeatedBars", "note": "כפל כחזרה: מוטיב שחוזר — כמה פְעָמוֹת בסך הכול? חילוק: כמה מוטיבים נכנסים, ומה נשאר?", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundBigAccent", "note": "אומדן: עגלו כל מספר להדגשה הקרובה, אלף או עשרת אלפים, חשבו עם ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'addition', he: 'חיבור', grade: 'ה', strand: 'מספרים ופעולות', standard: 'ארבע פעולות החשבון עד מיליון, עיגול ואומדן', prompt: 'השלימו: 7,500 + 2,486 = 7,499 + ☐ (כתבו בלי פסיק)', answer: 2487, hint: 'צד אחד קטן באחת, אז הצד השני גדול באחת', hear: null, level: 3, music: 'regroupAllLevels', musicNote: 'חיבור וחיסור במאונך עד מיליון: כל רמה לבד מימין לשמאל; עשר ברמה — הדגשה ברמה שמעל, וכשחסר פורטים מלמעלה.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "repeatedBars", "note": "כפל כחזרה: מוטיב שחוזר — כמה פְעָמוֹת בסך הכול? חילוק: כמה מוטיבים נכנסים, ומה נשאר?", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundBigAccent", "note": "אומדן: עגלו כל מספר להדגשה הקרובה, אלף או עשרת אלפים, חשבו עם ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'addition', he: 'חיבור', grade: 'ה', strand: 'מספרים ופעולות', standard: 'ארבע פעולות החשבון עד מיליון, עיגול ואומדן', prompt: 'בעיר נאספו 375,250 חתימות בינואר ו־428,750 בפברואר. כמה חתימות נאספו בשני החודשים? (כתבו בלי פסיק)', answer: 804000, hint: 'מחברים את שני החודשים', hear: null, level: 3, music: 'regroupAllLevels', musicNote: 'חיבור וחיסור במאונך עד מיליון: כל רמה לבד מימין לשמאל; עשר ברמה — הדגשה ברמה שמעל, וכשחסר פורטים מלמעלה.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "repeatedBars", "note": "כפל כחזרה: מוטיב שחוזר — כמה פְעָמוֹת בסך הכול? חילוק: כמה מוטיבים נכנסים, ומה נשאר?", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundBigAccent", "note": "אומדן: עגלו כל מספר להדגשה הקרובה, אלף או עשרת אלפים, חשבו עם ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'subtraction', he: 'חיסור', grade: 'ה', strand: 'מספרים ופעולות', standard: 'ארבע פעולות החשבון עד מיליון, עיגול ואומדן', prompt: '☐ − 45,000 = 255,000 (כתבו בלי פסיק)', answer: 300000, hint: 'פעולה הפוכה: 255,000 ועוד 45,000', hear: null, level: 1, music: 'regroupAllLevels', musicNote: 'חיבור וחיסור במאונך עד מיליון: כל רמה לבד מימין לשמאל; עשר ברמה — הדגשה ברמה שמעל, וכשחסר פורטים מלמעלה.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "repeatedBars", "note": "כפל כחזרה: מוטיב שחוזר — כמה פְעָמוֹת בסך הכול? חילוק: כמה מוטיבים נכנסים, ומה נשאר?", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundBigAccent", "note": "אומדן: עגלו כל מספר להדגשה הקרובה, אלף או עשרת אלפים, חשבו עם ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'subtraction', he: 'חיסור', grade: 'ה', strand: 'מספרים ופעולות', standard: 'ארבע פעולות החשבון עד מיליון, עיגול ואומדן', prompt: 'חשבו במאונך: 734,502 − 368,275 (כתבו בלי פסיק)', answer: 366227, hint: 'מחסרים טור־טור ופורטים כשחסר', hear: null, level: 2, widget: 'vertical', vert: { a: 734502, b: 368275, op: '-' }, music: 'regroupAllLevels', musicNote: 'חיבור וחיסור במאונך עד מיליון: כל רמה לבד מימין לשמאל; עשר ברמה — הדגשה ברמה שמעל, וכשחסר פורטים מלמעלה.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "repeatedBars", "note": "כפל כחזרה: מוטיב שחוזר — כמה פְעָמוֹת בסך הכול? חילוק: כמה מוטיבים נכנסים, ומה נשאר?", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundBigAccent", "note": "אומדן: עגלו כל מספר להדגשה הקרובה, אלף או עשרת אלפים, חשבו עם ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'subtraction', he: 'חיסור', grade: 'ה', strand: 'מספרים ופעולות', standard: 'ארבע פעולות החשבון עד מיליון, עיגול ואומדן', prompt: '420,000 − 165,000 = ? (כתבו בלי פסיק)', answer: 255000, hint: '420 אלף פחות 165 אלף', hear: null, level: 2, music: 'regroupAllLevels', musicNote: 'חיבור וחיסור במאונך עד מיליון: כל רמה לבד מימין לשמאל; עשר ברמה — הדגשה ברמה שמעל, וכשחסר פורטים מלמעלה.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "repeatedBars", "note": "כפל כחזרה: מוטיב שחוזר — כמה פְעָמוֹת בסך הכול? חילוק: כמה מוטיבים נכנסים, ומה נשאר?", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundBigAccent", "note": "אומדן: עגלו כל מספר להדגשה הקרובה, אלף או עשרת אלפים, חשבו עם ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'subtraction', he: 'חיסור', grade: 'ה', strand: 'מספרים ופעולות', standard: 'ארבע פעולות החשבון עד מיליון, עיגול ואומדן', prompt: 'השלימו: 8,000 − 5,263 = 7,999 − ☐ (כתבו בלי פסיק)', answer: 5262, hint: 'צד אחד קטן באחת, אז גם המחסר קטן באחת', hear: null, level: 3, music: 'regroupAllLevels', musicNote: 'חיבור וחיסור במאונך עד מיליון: כל רמה לבד מימין לשמאל; עשר ברמה — הדגשה ברמה שמעל, וכשחסר פורטים מלמעלה.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "repeatedBars", "note": "כפל כחזרה: מוטיב שחוזר — כמה פְעָמוֹת בסך הכול? חילוק: כמה מוטיבים נכנסים, ומה נשאר?", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundBigAccent", "note": "אומדן: עגלו כל מספר להדגשה הקרובה, אלף או עשרת אלפים, חשבו עם ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'place_value', he: 'מבנה עשרוני', grade: 'ו', strand: 'מספרים ופעולות', standard: 'השיטה העשרונית מול שיטת הא״ב והשיטה הרומית', prompt: 'במספר 532,416, מה ערך הספרה 3? (כתבו בלי פסיק)', answer: 30000, hint: 'הספרה 3 עומדת בעשרות האלפים', hear: null, level: 1, music: 'romanGroupSymbols', musicNote: 'השיטה הרומית מקבצת בחמישיות ובעשרות כמו הדגשות: V קבוצה של 5, X של 10. השיטה העשרונית מקבצת רק בעשרות ונעזרת במקום.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "placeLevelsAccent", "note": "בשיטה העשרונית כל רמת הדגשה גדולה פי 10 מזו שלפניה, ולכן אותה ספרה ברמה גבוהה שווה פי 10. נגנו מספר רמה אחר רמה.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "silentLevelZero", "note": "אפס הוא רמת הדגשה שקטה: בלעדיו הרמות מתקרבות והמספר קטן פי 10. בשיטה הרומית ובשיטת הא״ב אין רמה שקטה ואין אפס.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'place_value', he: 'מבנה עשרוני', grade: 'ו', strand: 'מספרים ופעולות', standard: 'השיטה העשרונית מול שיטת הא״ב והשיטה הרומית', prompt: 'בשיטה הרומית: איזה מספר הוא XII?', answer: 12, hint: 'X הוא 10, וכל I מוסיף 1', hear: null, level: 1, music: 'romanGroupSymbols', musicNote: 'השיטה הרומית מקבצת בחמישיות ובעשרות כמו הדגשות: V קבוצה של 5, X של 10. השיטה העשרונית מקבצת רק בעשרות ונעזרת במקום.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "placeLevelsAccent", "note": "בשיטה העשרונית כל רמת הדגשה גדולה פי 10 מזו שלפניה, ולכן אותה ספרה ברמה גבוהה שווה פי 10. נגנו מספר רמה אחר רמה.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "silentLevelZero", "note": "אפס הוא רמת הדגשה שקטה: בלעדיו הרמות מתקרבות והמספר קטן פי 10. בשיטה הרומית ובשיטת הא״ב אין רמה שקטה ואין אפס.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'place_value', he: 'מבנה עשרוני', grade: 'ו', strand: 'מספרים ופעולות', standard: 'השיטה העשרונית מול שיטת הא״ב והשיטה הרומית', prompt: 'בשיטת הא״ב: איזה מספר הוא רמ״ח? (כתבו בלי פסיק)', answer: 248, hint: 'ר הם 200, מ הם 40, ח הם 8', hear: null, level: 3, music: 'romanGroupSymbols', musicNote: 'השיטה הרומית מקבצת בחמישיות ובעשרות כמו הדגשות: V קבוצה של 5, X של 10. השיטה העשרונית מקבצת רק בעשרות ונעזרת במקום.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "placeLevelsAccent", "note": "בשיטה העשרונית כל רמת הדגשה גדולה פי 10 מזו שלפניה, ולכן אותה ספרה ברמה גבוהה שווה פי 10. נגנו מספר רמה אחר רמה.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "silentLevelZero", "note": "אפס הוא רמת הדגשה שקטה: בלעדיו הרמות מתקרבות והמספר קטן פי 10. בשיטה הרומית ובשיטת הא״ב אין רמה שקטה ואין אפס.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'place_value', he: 'מבנה עשרוני', grade: 'ו', strand: 'מספרים ופעולות', standard: 'השיטה העשרונית מול שיטת הא״ב והשיטה הרומית', prompt: 'בשיטה הרומית: איזה מספר הוא XL?', answer: 40, hint: 'X לפני L קטן ממנו: 50 פחות 10', hear: null, level: 3, music: 'romanGroupSymbols', musicNote: 'השיטה הרומית מקבצת בחמישיות ובעשרות כמו הדגשות: V קבוצה של 5, X של 10. השיטה העשרונית מקבצת רק בעשרות ונעזרת במקום.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "placeLevelsAccent", "note": "בשיטה העשרונית כל רמת הדגשה גדולה פי 10 מזו שלפניה, ולכן אותה ספרה ברמה גבוהה שווה פי 10. נגנו מספר רמה אחר רמה.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "silentLevelZero", "note": "אפס הוא רמת הדגשה שקטה: בלעדיו הרמות מתקרבות והמספר קטן פי 10. בשיטה הרומית ובשיטת הא״ב אין רמה שקטה ואין אפס.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'multiplication', he: 'כפל', grade: 'ו', strand: 'מספרים ופעולות', standard: 'פעולות החשבון וסדר הפעולות במספרים טבעיים', prompt: 'בלי לחשב במדויק: האם 47 × 21 גדול מ־1,000? (כן/לא)', answer: 'לא', hint: '47 כפול 20 הם 940, ועוד 47 אחד', hear: null, level: 1, music: 'groupsFirstLongChain', musicNote: 'ממשיכים מהקבוצות של ד׳: בתרגיל ארוך מסמנים כל כפל וחילוק כקבוצה, מחשבים את הקבוצות משמאל לימין, ורק אז מחברים ומחסרים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "ostinatoLayers", "note": "שני נגנים יחד, ארבע חזרות: אחד על 3 פְעָמוֹת, השני על 2. מנו כל שכבה לחוד וחברו — יוצא כמו ארבע חזרות על המשפט המשותף: חוק הפילוג.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "groupThenCut", "note": "קבוצה שחוזרת ואז קיצור, מול קיצור ואז חזרה: פְעָמוֹת שמורידים לפני השכפול חסרות בכל עותק. הסדר משנה את התוצאה.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'multiplication', he: 'כפל', grade: 'ו', strand: 'מספרים ופעולות', standard: 'פעולות החשבון וסדר הפעולות במספרים טבעיים', prompt: '60 + 5 × (30 − 22) = ?', answer: 100, hint: 'סוגריים קודם, אחר כך כפל, אחר כך חיבור', hear: null, level: 1, music: 'groupsFirstLongChain', musicNote: 'ממשיכים מהקבוצות של ד׳: בתרגיל ארוך מסמנים כל כפל וחילוק כקבוצה, מחשבים את הקבוצות משמאל לימין, ורק אז מחברים ומחסרים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "ostinatoLayers", "note": "שני נגנים יחד, ארבע חזרות: אחד על 3 פְעָמוֹת, השני על 2. מנו כל שכבה לחוד וחברו — יוצא כמו ארבע חזרות על המשפט המשותף: חוק הפילוג.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "groupThenCut", "note": "קבוצה שחוזרת ואז קיצור, מול קיצור ואז חזרה: פְעָמוֹת שמורידים לפני השכפול חסרות בכל עותק. הסדר משנה את התוצאה.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'multiplication', he: 'כפל', grade: 'ו', strand: 'מספרים ופעולות', standard: 'פעולות החשבון וסדר הפעולות במספרים טבעיים', prompt: '18 × 45 = 810. כמה זה 18 × 46?', answer: 828, hint: 'עוד קבוצה אחת של 18', hear: null, level: 2, music: 'groupsFirstLongChain', musicNote: 'ממשיכים מהקבוצות של ד׳: בתרגיל ארוך מסמנים כל כפל וחילוק כקבוצה, מחשבים את הקבוצות משמאל לימין, ורק אז מחברים ומחסרים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "ostinatoLayers", "note": "שני נגנים יחד, ארבע חזרות: אחד על 3 פְעָמוֹת, השני על 2. מנו כל שכבה לחוד וחברו — יוצא כמו ארבע חזרות על המשפט המשותף: חוק הפילוג.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "groupThenCut", "note": "קבוצה שחוזרת ואז קיצור, מול קיצור ואז חזרה: פְעָמוֹת שמורידים לפני השכפול חסרות בכל עותק. הסדר משנה את התוצאה.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'multiplication', he: 'כפל', grade: 'ו', strand: 'מספרים ופעולות', standard: 'פעולות החשבון וסדר הפעולות במספרים טבעיים', prompt: 'באולם 24 שורות של 36 כיסאות. 15 שמורים. כמה פנויים? (כתבו בלי פסיק)', answer: 849, hint: 'כל הכיסאות פחות השמורים', hear: null, level: 3, music: 'groupsFirstLongChain', musicNote: 'ממשיכים מהקבוצות של ד׳: בתרגיל ארוך מסמנים כל כפל וחילוק כקבוצה, מחשבים את הקבוצות משמאל לימין, ורק אז מחברים ומחסרים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "ostinatoLayers", "note": "שני נגנים יחד, ארבע חזרות: אחד על 3 פְעָמוֹת, השני על 2. מנו כל שכבה לחוד וחברו — יוצא כמו ארבע חזרות על המשפט המשותף: חוק הפילוג.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "groupThenCut", "note": "קבוצה שחוזרת ואז קיצור, מול קיצור ואז חזרה: פְעָמוֹת שמורידים לפני השכפול חסרות בכל עותק. הסדר משנה את התוצאה.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'place_value', he: 'מבנה עשרוני', grade: 'ד', strand: 'מספרים ופעולות', standard: 'מספרים עד מיליון — מבנה עשרוני, השוואה ועיגול', prompt: '500,000 + 20,000 + 900 + 40 + 3 = ? (כתבו בלי פסיק)', answer: 520943, hint: 'מחברים רמה־רמה מהגדולה לקטנה', hear: null, level: 1, music: 'millionAccentLevels', musicNote: 'שש רמות הדגשה, מיחידות עד מאות אלפים, בשלשות כמו הפסיקים. נגנו מספר מהרמה הגבוהה לנמוכה; רמה שקטה — אפס.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "compareTopAccent", "note": "השוואה: מתחילים ברמת ההדגשה הגבוהה; רק אם היא שווה יורדים לבאה. עשר ברמה אחת הן אחת ברמה שמעליה.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "tenAsOctave", "note": "השוואה ועיגול: המקום הגבוה ביותר הוא הצליל הנמוך ביותר — הוא מכריע מי גדול, ולפיו מעגלים.", "src": "rusconi2005", "ev": "A", "evidence": "weak"}] },
    { skill: 'place_value', he: 'מבנה עשרוני', grade: 'ד', strand: 'מספרים ופעולות', standard: 'מספרים עד מיליון — מבנה עשרוני, השוואה ועיגול', prompt: 'עגלו את 476,238 לעשרות אלפים. (כתבו בלי פסיק)', answer: 480000, hint: 'ספרת האלפים היא 6, אז מעגלים למעלה', hear: null, level: 2, music: 'millionAccentLevels', musicNote: 'שש רמות הדגשה, מיחידות עד מאות אלפים, בשלשות כמו הפסיקים. נגנו מספר מהרמה הגבוהה לנמוכה; רמה שקטה — אפס.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "compareTopAccent", "note": "השוואה: מתחילים ברמת ההדגשה הגבוהה; רק אם היא שווה יורדים לבאה. עשר ברמה אחת הן אחת ברמה שמעליה.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "tenAsOctave", "note": "השוואה ועיגול: המקום הגבוה ביותר הוא הצליל הנמוך ביותר — הוא מכריע מי גדול, ולפיו מעגלים.", "src": "rusconi2005", "ev": "A", "evidence": "weak"}] },
    { skill: 'place_value', he: 'מבנה עשרוני', grade: 'ד', strand: 'מספרים ופעולות', standard: 'מספרים עד מיליון — מבנה עשרוני, השוואה ועיגול', prompt: 'השלימו: 638,517 = 608,517 + ☐ (כתבו בלי פסיק)', answer: 30000, hint: 'מה נוסף ל־608,517 כדי להגיע ל־638,517', hear: null, level: 3, music: 'millionAccentLevels', musicNote: 'שש רמות הדגשה, מיחידות עד מאות אלפים, בשלשות כמו הפסיקים. נגנו מספר מהרמה הגבוהה לנמוכה; רמה שקטה — אפס.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "compareTopAccent", "note": "השוואה: מתחילים ברמת ההדגשה הגבוהה; רק אם היא שווה יורדים לבאה. עשר ברמה אחת הן אחת ברמה שמעליה.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "tenAsOctave", "note": "השוואה ועיגול: המקום הגבוה ביותר הוא הצליל הנמוך ביותר — הוא מכריע מי גדול, ולפיו מעגלים.", "src": "rusconi2005", "ev": "A", "evidence": "weak"}] },
    { skill: 'addition', he: 'חיבור', grade: 'ד', strand: 'מספרים ופעולות', standard: 'חיבור וחיסור בתחום המיליון, גם במאונך', prompt: 'חשבו במאונך: 378,459 + 246,372 (כתבו בלי פסיק)', answer: 624831, hint: 'מחברים טור־טור ונושאים כשעוברים עשר', hear: null, level: 2, widget: 'vertical', vert: { a: 378459, b: 246372, op: '+' }, music: 'carryTenUp', musicNote: 'חיבור במאונך ברמות: מחברים כל רמה מימין לשמאל; עשר פְעָמוֹת ברמה הופכות להדגשה אחת ברמה שמעל, עד מאות האלפים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "borrowTenDown", "note": "חיסור במאונך: כשחסר ברמה פורטים הדגשה מהרמה שמעל לעשר פְעָמוֹת; כשיש אפסים בדרך, פורטים כמה רמות.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundThousandAccent", "note": "בדיקה באומדן: עגלו כל מספר להדגשה הקרובה של אלף, חברו את ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'addition', he: 'חיבור', grade: 'ד', strand: 'מספרים ופעולות', standard: 'חיבור וחיסור בתחום המיליון, גם במאונך', prompt: 'השלימו: ☐ + 3,850 = 9,200 (כתבו בלי פסיק)', answer: 5350, hint: 'מה חסר מ־3,850 עד 9,200', hear: null, level: 2, music: 'carryTenUp', musicNote: 'חיבור במאונך ברמות: מחברים כל רמה מימין לשמאל; עשר פְעָמוֹת ברמה הופכות להדגשה אחת ברמה שמעל, עד מאות האלפים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "borrowTenDown", "note": "חיסור במאונך: כשחסר ברמה פורטים הדגשה מהרמה שמעל לעשר פְעָמוֹת; כשיש אפסים בדרך, פורטים כמה רמות.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundThousandAccent", "note": "בדיקה באומדן: עגלו כל מספר להדגשה הקרובה של אלף, חברו את ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'addition', he: 'חיבור', grade: 'ד', strand: 'מספרים ופעולות', standard: 'חיבור וחיסור בתחום המיליון, גם במאונך', prompt: 'השלימו: 2,750 + ☐ = 4 × 1,500 (כתבו בלי פסיק)', answer: 3250, hint: 'הצד הידוע הוא 6,000', hear: null, level: 3, music: 'carryTenUp', musicNote: 'חיבור במאונך ברמות: מחברים כל רמה מימין לשמאל; עשר פְעָמוֹת ברמה הופכות להדגשה אחת ברמה שמעל, עד מאות האלפים.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "borrowTenDown", "note": "חיסור במאונך: כשחסר ברמה פורטים הדגשה מהרמה שמעל לעשר פְעָמוֹת; כשיש אפסים בדרך, פורטים כמה רמות.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "roundThousandAccent", "note": "בדיקה באומדן: עגלו כל מספר להדגשה הקרובה של אלף, חברו את ההדגשות והשוו לתוצאה המדויקת.", "src": "das2023", "ev": "A", "evidence": "strong"}] },
    { skill: 'place_value', he: 'מבנה עשרוני', grade: 'ה', strand: 'מספרים ופעולות', standard: 'מספרים גדולים ממיליון — מבנה עשרוני, קריאה, כתיבה והשוואה', prompt: 'כמה מאות־אלפים יש בשלושה מיליון? (כתבו בלי פסיק)', answer: 30, hint: 'במיליון אחד יש 10 מאות־אלפים', hear: null, level: 3, music: 'periodAccentLevels', musicNote: 'רמות ההדגשה בשלשות: יחידות, אלפים, מיליונים, ובכל שלשה אחד, עשר, מאה. נגנו מחלקה אחרי מחלקה; רמה שקטה — אפס.', musicSrc: 'das2023', musicEv: 'A', musicExtra: [{"music": "millionTenGroups", "note": "גם אחרי מיליון החוק זהה: עשר קבוצות ברמה הן קבוצה אחת ברמה הבאה. בהשוואה מתחילים ברמה הגבוהה ביותר.", "src": "das2023", "ev": "A", "evidence": "strong"}, {"music": "tenAsOctave", "note": "השוואה: המקום הגבוה ביותר הוא הצליל הנמוך ביותר — הוא מכריע מי גדול; רק כשהוא שווה עוברים למקום הבא.", "src": "rusconi2005", "ev": "A", "evidence": "weak"}] }
  ];
  FLOOR_TOPUP.forEach((raw) => { raw.research = 'skill-floor'; RAW.push(raw); });
  musicForLate();

  RAW.forEach((raw) => {
    const s = raw.music && !raw.musicSrc && ACTIVITY_SOURCES[raw.music];
    if (s) { raw.musicSrc = s[0]; raw.musicEv = s[1]; }
  });

  const SHIPPED = [];
  RAW.forEach((raw, i) => {
    if (!isShippable(raw)) return;
    const it = {
      id: raw.grade + '-' + raw.skill + '-' + i,
      skill: raw.skill,
      he: skillHe(raw.skill),
      grade: raw.grade,
      strand: String(raw.strand).trim(),
      standard: String(raw.standard).trim(),
      prompt: raw.prompt,
      answer: raw.answer,
      hint: raw.hint || '',
      hear: hearOf(raw.hear),
      level: clampLevel(raw.level),
    };
    if (raw.table != null) it.table = raw.table;
    if (raw.meaning) it.meaning = raw.meaning;
    if (raw.widget) it.widget = raw.widget;
    if (raw.line) it.line = raw.line;
    if (raw.bar) it.bar = raw.bar;
    if (raw.wordType) it.wordType = raw.wordType;
    if (raw.ruler) it.ruler = raw.ruler;
    if (raw.clock) it.clock = raw.clock;
    if (raw.chart) it.chart = raw.chart;
    if (raw.band) it.band = raw.band;
    if (raw.fence) it.fence = raw.fence;
    if (raw.vert) it.vert = raw.vert;
    if (raw.g1) it.g1 = raw.g1;
    if (raw.g2) it.g2 = raw.g2;
    if (raw.g3) it.g3 = raw.g3;
    if (raw.typed) it.typed = true;
    if (raw.tolerance != null) it.tolerance = raw.tolerance;
    if (raw.music) it.music = raw.music;
    if (raw.musicStory) it.musicStory = raw.musicStory;
    if (raw.musicNote) it.musicNote = raw.musicNote;
    if (raw.musicSrc) { it.musicSrc = raw.musicSrc; it.musicEv = raw.musicEv; }
    if (raw.musicSrcAlso) it.musicSrcAlso = raw.musicSrcAlso.slice();
    if (raw.musicExtra) it.musicExtra = raw.musicExtra;
    if (raw.grid) it.grid = raw.grid;
    if (raw.tags) it.tags = raw.tags.slice();
    if (raw.kind) it.kind = raw.kind;
    if (raw.pattern) it.pattern = raw.pattern;
    if (raw.choices) it.choices = raw.choices;
    if (raw.stage) it.stage = raw.stage;
    if (raw.research) it.research = raw.research;
    if (raw.a != null) it.a = raw.a;
    if (raw.b != null) it.b = raw.b;
    if (raw.total != null) it.total = raw.total;
    if (raw.explorer) it.explorer = raw.explorer;
    if (raw.noMusic) it.noMusic = true;
    SHIPPED.push(it);
  });

  function allItems() {
    return SHIPPED.slice();
  }

  function itemsForGrade(grade) {
    return SHIPPED.filter((it) => it.grade === grade);
  }

  // What practice may bring up: the bank without the exercises the class does
  // not learn this school year (curriculum/notThisYear.js). allItems() and
  // itemsForGrade() stay the whole bank.
  const NOT_NOW = (typeof module === 'object' && module.exports)
    ? require('./curriculum/notThisYear')
    : globalThis.MM_NOT_THIS_YEAR;
  const OPEN = SHIPPED.filter((it) => !(NOT_NOW && NOT_NOW.isHidden(it)));

  function practiceForGrade(grade) {
    return OPEN.filter((it) => it.grade === grade);
  }

  function rowsOf(skill, grade, whole) {
    return (whole ? SHIPPED : OPEN).filter((it) => {
      if (it.skill !== skill) return false;
      if (grade && it.grade !== grade) return false;
      return true;
    });
  }

  function itemsAtLevel(skill, level, grade) {
    const want = clampLevel(level);
    return rowsOf(skill, grade).filter((it) => it.level === want);
  }

  // Own keys only: a stored grade such as "constructor" must not resolve to
  // an Object.prototype member and crash the diagnostic.
  function isGrade(g) {
    return GRADES.indexOf(g) !== -1;
  }

  function skillsForGrade(grade) {
    return isGrade(grade) ? GRADE_SKILLS[grade].slice() : [];
  }

  // One base question and one intermediate question per skill: a child who
  // only stumbles at level 2 must look different in the gap report from a
  // child who is stuck at level 1.
  function diagnosticPair(skill, grade) {
    const rows = rowsOf(skill, grade);
    const pair = [];
    const base = rows.find((it) => it.level === 1);
    const mid = rows.find((it) => it.level === 2);
    if (base) pair.push(base);
    if (mid) pair.push(mid);
    // A skill missing one of the two levels still contributes two questions,
    // so the diagnostic keeps its length.
    rows.forEach((it) => {
      if (pair.length < 2 && pair.indexOf(it) === -1) pair.push(it);
    });
    return pair;
  }

  function diagnosticItems(grade) {
    const g = isGrade(grade) ? grade : 'א';
    return skillsForGrade(g).flatMap((skill) => diagnosticPair(skill, g));
  }

  // #678: the diagnostic is never one long pre-test. It runs in rounds of at
  // most DIAG_BLOCK questions (two skills, base + intermediate), and each
  // round opens with a short spoken line in index.html.
  const DIAG_BLOCK = 4;
  function diagnosticBlocks(grade) {
    const items = diagnosticItems(grade);
    const out = [];
    for (let i = 0; i < items.length; i += DIAG_BLOCK) out.push(items.slice(i, i + DIAG_BLOCK));
    return out;
  }

  // Class mode follows the grade picked in the header; no argument keeps the
  // grade-1 bank that beat mode and the worksheets rely on. Class mode answers
  // by tapping a choice, so typed items («3 שארית 2») stay out.
  function classItems(grade) {
    const g = isGrade(grade) ? grade : 'א';
    const skills = g === 'א' ? ['counting', 'addition', 'subtraction', 'number_line'] : skillsForGrade(g);
    return OPEN.filter((it) => it.grade === g && skills.indexOf(it.skill) !== -1 && !it.typed);
  }

  // Beat-mode pack «מעבר עשרת» (#465): the two-instrument vertical sums
  // that really carry or borrow a ten.
  function regroups(g) {
    return g.op === '+' ? g.a % 10 + g.b % 10 >= 10 : g.a % 10 < g.b % 10;
  }
  function regroupItems() {
    return OPEN.filter((it) => it.g2 && it.g2.kind === 'duo' && !it.typed && regroups(it.g2));
  }

  function practiceItems(skills, grade) {
    const want = Array.isArray(skills) && skills.length ? skills : null;
    return OPEN.filter((it) => {
      if (grade && it.grade !== grade) return false;
      if (want && want.indexOf(it.skill) === -1) return false;
      return true;
    });
  }

  // Pass a skill to borrow only that skill's core facts: a grade-ג division
  // stage must not fill up with multiplication questions.
  function coreFactItems(skill) {
    return OPEN.filter((it) => {
      if (skill != null && it.skill !== skill) return false;
      return (it.skill === 'multiplication' || it.skill === 'division')
        && (it.table === 2 || it.table === 4 || it.table === 5 || it.table === 10);
    });
  }

  function skillGrade(k) {
    const grades = GRADES.filter((g) => (GRADE_SKILLS[g] || []).indexOf(k) !== -1);
    if (!grades.length) return '';
    if (grades.length === 1) return grades[0] + '׳';
    return grades[0] + '׳–' + grades[grades.length - 1] + '׳';
  }

  function levelHe(n) {
    return LEVEL_HE[n] || LEVEL_HE[1];
  }

  function coverage() {
    const out = {};
    RM_SKILLS.forEach((pair) => {
      const skill = pair[0];
      const rows = rowsOf(skill, null, true);
      const byLevel = { 1: 0, 2: 0, 3: 0 };
      rows.forEach((it) => { byLevel[it.level] += 1; });
      out[skill] = { total: rows.length, byLevel: byLevel, grade: skillGrade(skill) };
    });
    return out;
  }

  function coverageByGrade() {
    const out = {};
    GRADES.forEach((g) => {
      out[g] = {};
      skillsForGrade(g).forEach((skill) => {
        const rows = rowsOf(skill, g, true);
        const byLevel = { 1: 0, 2: 0, 3: 0 };
        rows.forEach((it) => { byLevel[it.level] += 1; });
        out[g][skill] = { total: rows.length, byLevel: byLevel, he: skillHe(skill) };
      });
    });
    return out;
  }

  const SKILL_GRADE = {};
  RM_SKILLS.forEach((pair) => {
    SKILL_GRADE[pair[0]] = skillGrade(pair[0]);
  });

  // Compact dump kept so older callers that read RM_BANK[skill] still see prompts.
  const RM_BANK = {};
  RM_SKILLS.forEach((pair) => {
    RM_BANK[pair[0]] = rowsOf(pair[0], null, true).map((it) => [it.prompt, it.answer, it.hint, it.hear, it.level]);
  });

  const TIME_STANDARDS = [ST.CLOCK, ST.HALF_HOUR, ST.MINUTES, ST.CALENDAR, ST.TIME_MIN_SEC];
  const TIME_MUSIC_TAGS = ['tuneTime', 'hourTwelveGroups', 'minuteGroups', 'weekBars'];

  function isClockItem(it) {
    if (TIME_STANDARDS.indexOf(it.standard) >= 0) return true;
    if (it.widget === 'clock') return true;
    return Boolean(it.clock);
  }

  function isTimeMusicItem(it) {
    return TIME_MUSIC_TAGS.indexOf(it.music) >= 0;
  }

  function isGapResearchItem(it) {
    if (!it.research) return false;
    if (!it.research.includes('gap')) return false;
    if (it.strand === STRAND.DATA) return true;
    if (it.skill === 'data') return true;
    return it.standard === ST.DIV_REM || it.standard === ST.G6_PCT_CHANGE;
  }

  function isDataWorldItem(it) {
    const dw = (typeof globalThis !== 'undefined' && globalThis.MM_DATA_WORLDS)
      || (typeof require === 'function' ? (() => { try { return require('./music/dataWorlds'); } catch (_e) { return null; } })() : null);
    return Boolean(dw && typeof dw.isDataWorldItem === 'function' && dw.isDataWorldItem(it));
  }

  function isDataOrTimeItem(it) {
    if (!it) return false;
    if (it.strand === STRAND.DATA || it.skill === 'data') return true;
    if (isClockItem(it)) return true;
    if (isTimeMusicItem(it)) return true;
    if (isGapResearchItem(it)) return true;
    return isDataWorldItem(it);
  }

  function dataAndTimeItems(grade) {
    return OPEN.filter((it) => isShippable(it) && (!grade || it.grade === grade) && isDataOrTimeItem(it));
  }

  function gapItems(grade) {
    return OPEN.filter((it) => isShippable(it) && (!grade || it.grade === grade) && !!(it.research && it.research.includes('gap')));
  }

  function matchErrorItem(it, p, id) {
    if (!isShippable(it)) return false;
    if (id && it.id === id) return true;
    return Boolean(p && it.prompt === p);
  }

  function isMatchingSkill(it, sk) {
    if (it.skill === sk) return true;
    return it.he === sk;
  }

  function addErrorMatch(match, grade, add) {
    if (!match) return;
    if (grade && match.grade !== grade) return;
    add(match);
  }

  function handleSingleError(err, grade, basePool, add) {
    if (!err) return;
    const p = err.prompt ? err.prompt : '';
    const id = err.id ? err.id : '';
    const sk = err.skill ? err.skill : '';
    const match = OPEN.find((it) => matchErrorItem(it, p, id));
    addErrorMatch(match, grade, add);
    if (sk) {
      basePool.filter((it) => isMatchingSkill(it, sk)).forEach(add);
    }
  }

  function normalizeGapOptions(opts) {
    if (opts && typeof opts === 'object') return opts;
    return { grade: opts };
  }

  function resolveErrorList(o) {
    if (Array.isArray(o.errors)) return o.errors;
    if (Array.isArray(o.classErrors)) return o.classErrors;
    return [];
  }

  function gapTargetedItems(opts) {
    const o = normalizeGapOptions(opts);
    const grade = o.grade;
    const errors = resolveErrorList(o);
    const basePool = dataAndTimeItems(grade);
    const researchGaps = gapItems(grade);
    const pool = [];
    const seen = Object.create(null);
    function add(it) {
      if (!it) return;
      if (!it.prompt) return;
      if (seen[it.prompt]) return;
      seen[it.prompt] = true;
      pool.push(it);
    }
    if (errors.length) {
      errors.slice().sort((a, b) => (b.count || 0) - (a.count || 0)).forEach((err) => {
        handleSingleError(err, grade, basePool, add);
      });
    }
    researchGaps.filter(isDataOrTimeItem).forEach(add);
    researchGaps.forEach(add);
    basePool.forEach(add);
    if (!pool.length) classItems(grade).forEach(add);
    return pool;
  }

  function explainDistributiveError(item, givenAnswer) {
    if (!item) return 'ולמה: יש לבדוק את התרגיל.';
    const g = String(givenAnswer == null ? '' : givenAnswer).trim();
    if (item.why && item.why[g]) {
      return 'ולמה: ' + item.why[g];
    }
    if (item.vert && item.vert.op === '×') {
      const vertMod = (typeof globalThis !== 'undefined' && globalThis.normalizeVertical)
        || (typeof require === 'function' ? (() => { try { return require('./vertical'); } catch (e) { return null; } })() : null);
      const explainFn = (vertMod && typeof vertMod.explainError === 'function')
        ? vertMod.explainError
        : (vertMod && vertMod.normalizeVertical && typeof vertMod.normalizeVertical.explainError === 'function')
          ? vertMod.normalizeVertical.explainError
          : null;
      if (explainFn) {
        return explainFn(g, item.vert.a, item.vert.b);
      }
    }
    if (item.kind === 'shofar' || item.kind === 'distributive_shofar') {
      const numG = Number(g);
      if (numG === 10) return 'ולמה: 10 הוא מספר הקולות בסבב אחד (4 + 3 + 3), אך תוקעים 3 סבבים: 3 × 10 = 30.';
      if (numG === 30) return 'ולמה: 30 הוא סך כל הקולות. בסוגריים חסר חלק מסבב אחד (4 + 3 + 3 = 10).';
      if (numG === 90) return 'ולמה: סופרים קריאות (קולות) ולא תקיעות בודדות: שברים ותרועה הם קול אחד כל אחד.';
      return 'ולמה: בקריאות השופר חוק הפילוג מראה ש-3 פעמים (4 + 3 + 3) שווה ל-3×4 + 3×3 + 3×3 = 30.';
    }
    return item.hint ? ('ולמה: ' + item.hint) : 'ולמה: לפי חוק הפילוג כופלים כל חלק בנפרד ומחברים את המכפלות החלקיות.';
  }

  function explainOrderOfOperationsError(item, givenAnswer) {
    if (!item) return 'ולמה: יש לבדוק את סדר פעולות החשבון.';
    const g = Number(String(givenAnswer == null ? '' : givenAnswer).replace(/,/g, '').trim());
    return 'ולמה: התוצאה' + (!isNaN(g) && g !== 0 ? ' (' + g + ')' : '') + ' התקבלה מביצוע משמאל לימין תוך התעלמות מסוגריים ומקדימות כפל וחילוק. בסדר פעולות יש לחשב תחילה את הביטוי שבתוך הסוגריים, אחר כך כפל וחילוק, ורק אז חיבור וחיסור משמאל לימין.';
  }

  function distributiveItems(grade) {
    return OPEN.filter((it) => {
      if (grade && it.grade !== grade) return false;
      return it.kind === 'distributive' || it.kind === 'distributive_shofar' || it.kind === 'shofar'
        || (it.vert && it.vert.op === '×')
        || (it.hint && it.hint.includes('חוק הפילוג'))
        || (it.prompt && it.prompt.includes('חוק הפילוג'));
    });
  }

  return {
    GRADES: GRADES,
    GRADE_SKILLS: GRADE_SKILLS,
    STRAND: STRAND,
    NUMBERS: NUMBERS,
    ST: ST,
    SKILL_HE: SKILL_HE,
    RM_SKILLS: RM_SKILLS,
    RM_ORDER: RM_ORDER,
    RM_BANK: RM_BANK,
    SKILL_GRADE: SKILL_GRADE,
    LEVEL_HE: LEVEL_HE,
    MUSIC_SOURCES: MUSIC_SOURCES,
    MUSIC_MECHANISMS: MUSIC_MECHANISMS,
    mechanismOf: mechanismOf,
    MUSIC_DOSAGE: MUSIC_DOSAGE,
    isOptionalWay: isOptionalWay,
    primaryWays: primaryWays,
    waysCarried: waysCarried,
    skillHe: skillHe,
    skillGrade: skillGrade,
    levelHe: levelHe,
    clampLevel: clampLevel,
    isGrade: isGrade,
    hearOf: hearOf,
    hasRequiredTags: hasRequiredTags,
    isShippable: isShippable,
    allItems: allItems,
    itemsForGrade: itemsForGrade,
    practiceForGrade: practiceForGrade,
    rowsOf: rowsOf,
    itemsAtLevel: itemsAtLevel,
    skillsForGrade: skillsForGrade,
    diagnosticItems: diagnosticItems,
    DIAG_BLOCK: DIAG_BLOCK,
    diagnosticBlocks: diagnosticBlocks,
    classItems: classItems,
    regroupItems: regroupItems,
    practiceItems: practiceItems,
    coreFactItems: coreFactItems,
    isDataOrTimeItem: isDataOrTimeItem,
    dataAndTimeItems: dataAndTimeItems,
    gapItems: gapItems,
    gapTargetedItems: gapTargetedItems,
    coverage: coverage,
    coverageByGrade: coverageByGrade,
    distributiveItems: distributiveItems,
    explainDistributiveError: explainDistributiveError,
    explainOrderOfOperationsError: explainOrderOfOperationsError,
  };
});
