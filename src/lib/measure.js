// MelodyMath — length in non-standard units then cm, and a whole-hour clock
// face (כיתה א׳–ב׳, יחידת מדידה), plus the unit-change, area and perimeter
// facts the ב׳–ד׳ measurement items are checked against. Display widgets: the
// child reads the picture and types the answer in the normal answer box, same
// pattern as numberLine and bar44.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function clampInt(n, min, max) {
    const v = Math.round(Number(n));
    if (!Number.isFinite(v)) return min;
    return Math.min(max, Math.max(min, v));
  }

  function normalizeRuler(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const unit = src.unit === 'cm' ? 'cm' : 'unit';
    let length = Math.round(Number(src.length));
    if (!Number.isFinite(length) || length < 1) length = 1;
    length = Math.min(20, length);
    // A cm object may start past 0: the child counts the spaces from where it
    // starts, not the number at its end (docs/research/topics/045-length.md).
    const start = unit === 'cm' ? clampInt(src.start == null ? 0 : src.start, 0, 20 - length) : 0;
    // Imported items (banks.js keeps raw.ruler as-is) may carry a custom
    // label; keep it a plain non-empty string so the renderer can escape it.
    const custom = typeof src.label === 'string' || typeof src.label === 'number' ? String(src.label).trim() : '';
    const label = custom || (unit === 'cm' ? 'ס״מ' : 'יחידות');
    return { unit: unit, length: length, start: start, label: label };
  }

  // The picture never prints the length: reading it is the exercise. A cm
  // ruler shows its numbered marks under the object; the screen-reader label
  // gives what a sighted child sees — where the object starts and ends.
  function renderRulerHtml(ruler) {
    const R = normalizeRuler(ruler);
    const label = escapeHtml(R.label);
    const cells = [];
    for (let i = 0; i < R.start; i++) cells.push('<span class="ruler-gap" aria-hidden="true">&nbsp;</span>');
    for (let i = 0; i < R.length; i++) {
      cells.push(R.unit === 'cm'
        ? '<span class="ruler-cell ruler-cm" aria-hidden="true"></span>'
        : '<span class="ruler-cell" aria-hidden="true">🟫</span>');
    }
    if (R.unit !== 'cm') {
      return '<div class="ruler" dir="ltr" role="img" aria-label="שורה של ' + R.length + ' ' + label + ' לספירה">'
        + '<div class="ruler-track">' + cells.join('') + '</div>'
        + '<p class="ruler-read">סופרים את הקוביות, אחת אחת.</p>'
        + '</div>';
    }
    // Two marks past the object, so the last number on the ruler is not
    // always the end of the thing being measured. A ruler of about 14 cm or
    // more does not fit a phone at a readable tick size: it scrolls, and
    // says so.
    const TAIL = 2;
    for (let i = 0; i < TAIL; i++) cells.push('<span class="ruler-gap ruler-tail" aria-hidden="true">&nbsp;</span>');
    const span = R.start + R.length + TAIL;
    const marks = [];
    for (let m = 0; m <= span; m++) marks.push('<span class="ruler-mark" aria-hidden="true">' + m + '</span>');
    const long = span >= 16;
    return '<div class="ruler' + (long ? ' ruler-long' : '') + '" dir="ltr" role="img" aria-label="סרגל ב' + label + ': העצם מתחיל בשנתה ' + R.start
      + ' ונגמר בשנתה ' + (R.start + R.length) + '">'
      + '<div class="ruler-track">' + cells.join('') + '</div>'
      + '<div class="ruler-marks">' + marks.join('') + '</div>'
      + (long ? '<p class="ruler-scroll">אם הסרגל לא נגמר על המסך — גללו הצידה.</p>' : '')
      + '<p class="ruler-read">סופרים את הרווחים בין השנתות, מתחילת העצם עד סופו.</p>'
      + '</div>';
  }

  function bindRuler(root, ruler) {
    if (!root) return null;
    root.innerHTML = renderRulerHtml(ruler);
    return {};
  }

  function normalizeClock(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    let hour = Math.round(Number(src.hour));
    if (!Number.isFinite(hour) || hour < 1 || hour > 12) hour = 12;
    // minutes in steps of five; the hour hand then sits between two numbers
    let minute = Math.round(Number(src.minute));
    if (!Number.isFinite(minute) || minute < 0 || minute > 55 || minute % 5) minute = 0;
    return { hour: hour, minute: minute };
  }

  function clockHandAngle(hour, minute) {
    // Hour hand: 30° per hour, and half a degree for every minute past it.
    return (hour % 12) * 30 + (Number(minute) || 0) * 0.5;
  }

  function renderClockHtml(clock) {
    const C = normalizeClock(clock);
    const angle = clockHandAngle(C.hour, C.minute);
    const next = (C.hour % 12) + 1;
    // Where the hands point, never the time itself: reading it is the exercise.
    const hourAt = C.minute ? 'בין ' + C.hour + ' ל־' + next : 'על ' + C.hour;
    const minAt = C.minute ? C.minute / 5 : 12;
    const numbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (n) {
      const a = (n % 12) * 30;
      return '<span class="clock-num" style="transform:rotate(' + a + 'deg) translateY(-42%) rotate(-' + a + 'deg)">' + n + '</span>';
    }).join('');
    // The face never prints the time: reading the hands is the exercise.
    return '<div class="clock" role="img" aria-label="שעון: מחוג השעות הקצר מצביע ' + hourAt + ', ומחוג הדקות הארוך על ' + minAt + '">'
      + '<div class="clock-face">' + numbers
      + '<div class="clock-hand clock-hour" style="transform:rotate(' + angle + 'deg)"></div>'
      + '<div class="clock-hand clock-min" style="transform:rotate(' + (C.minute * 6) + 'deg)"></div>'
      + '<div class="clock-center"></div>'
      + '</div>'
      + '<p class="clock-read">המחוג הקצר מראה את השעה.</p>'
      + '</div>';
  }

  function bindClock(root, clock) {
    if (!root) return null;
    root.innerHTML = renderClockHtml(clock);
    return {};
  }

  // ---- unit tables for the measurement bank (כיתות א׳–ד׳) ----
  // One row per family, every unit written as a count of the family's base
  // unit, so convert() stays a single rule instead of a pair per conversion.
  // כסף is here because the programme files it under מדידות, and אגורות are
  // its base unit. `year` is a plain non-leap year — the only one the bank
  // asks about; months are not a fixed length, so there is no month unit.
  const UNITS = {
    length: { mm: 1, cm: 10, m: 1000, km: 1000000 },
    mass: { g: 1, kg: 1000 },
    volume: { ml: 1, l: 1000 },
    time: { min: 1, hour: 60, day: 1440, week: 10080, year: 525600 },
    money: { agora: 1, shekel: 100 },
  };

  function familyOf(unit) {
    const names = Object.keys(UNITS);
    for (let i = 0; i < names.length; i++) {
      if (Object.prototype.hasOwnProperty.call(UNITS[names[i]], unit)) return names[i];
    }
    return null;
  }

  // null, never a number, when the units are unknown or belong to different
  // families: 3 ק״ג is not 3 ליטר, and a bank answer must not pretend it is.
  function convert(value, from, to) {
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    const family = familyOf(from);
    if (!family || familyOf(to) !== family) return null;
    return (n * UNITS[family][from]) / UNITS[family][to];
  }

  // coins: [[value, count], ...] in one unit; the total comes back in it.
  function coinsTotal(coins) {
    if (!Array.isArray(coins) || !coins.length) return null;
    let sum = 0;
    for (let i = 0; i < coins.length; i++) {
      const pair = Array.isArray(coins[i]) ? coins[i] : [];
      const value = Number(pair[0]);
      const count = Number(pair[1]);
      if (!Number.isFinite(value) || !Number.isFinite(count)) return null;
      if (value < 0 || count < 0) return null;
      sum += value * count;
    }
    return sum;
  }

  // Change is only change when the payment covers the price.
  function change(paid, cost) {
    const p = Number(paid);
    const c = Number(cost);
    if (!Number.isFinite(p) || !Number.isFinite(c) || c > p) return null;
    return p - c;
  }

  // כיתה ב׳–ד׳: the unit changes a prompt names in Hebrew. Each unit is a
  // count of the smallest unit of its kind; length, weight, volume and time
  // never convert into each other, so a mixed pair is null, not a number.
  const UNIT_HE = {
    'מ״מ': ['len', 1], 'ס״מ': ['len', 10], 'מטר': ['len', 1000], 'מטרים': ['len', 1000], 'ק״מ': ['len', 1000000],
    'גרם': ['mass', 1], 'ק״ג': ['mass', 1000],
    'מ״ל': ['vol', 1], 'ליטר': ['vol', 1000],
    'דקות': ['time', 1], 'שעה': ['time', 60], 'שעות': ['time', 60],
    'יממה': ['time', 1440], 'יממות': ['time', 1440], 'ימים': ['time', 1440],
    'שבוע': ['time', 10080], 'שבועות': ['time', 10080],
  };

  function convertUnits(value, from, to) {
    const a = UNIT_HE[from];
    const b = UNIT_HE[to];
    const v = Number(value);
    if (!a || !b || a[0] !== b[0] || !Number.isFinite(v)) return null;
    return v * a[1] / b[1];
  }

  function rectArea(length, width) {
    const l = Number(length);
    const w = Number(width);
    if (!(l > 0) || !(w > 0)) return null;
    return l * w;
  }

  // A polygon, so three sides at least; a missing or non-positive side is a
  // broken prompt rather than a perimeter of zero.
  function perimeter(sides) {
    if (!Array.isArray(sides) || sides.length < 3) return null;
    const n = sides.map(Number);
    if (n.some(function (x) { return !(x > 0); })) return null;
    return n.reduce(function (s, x) { return s + x; }, 0);
  }

  // ---- common measurement error patterns & adaptive remediation drills ----
  const MEASURE_ERROR_PATTERNS = Object.freeze({
    ruler_nonzero_start: {
      id: 'ruler_nonzero_start',
      strand: 'measure',
      skill: 'measurement',
      defaultGrade: 'א',
      topicPrefix: 'מדידת אורך',
      labelHe: 'מדידה בסרגל שלא מתחיל ב־0',
      misconceptionHe: 'קריאת המספר שבקצה העצם במקום ספירת הרווחים מנקודת ההתחלה.',
      remediationHe: 'סופרים רק את הרווחים בין השנתות מנקודת ההתחלה עד סוף העצם (סוף פחות התחלה).',
      buildDrill: function (ctx) {
        const start = ctx && ctx.ruler && ctx.ruler.start > 0 ? clampInt(ctx.ruler.start, 1, 6) : 2;
        const length = ctx && ctx.ruler && ctx.ruler.length > 0 ? clampInt(ctx.ruler.length, 3, 9) : 5;
        const ruler = normalizeRuler({ unit: 'cm', length: length, start: start });
        return {
          prompt: 'העצם מתחיל בשנתה ' + ruler.start + ' ונגמר בשנתה ' + (ruler.start + ruler.length) + '. מה אורכו בס״מ?',
          answer: ruler.length,
          hint: 'סופרים רווחים משנתה ' + ruler.start + ' עד שנתה ' + (ruler.start + ruler.length) + '.',
          he: 'תיקון מדידת אורך',
          skill: 'measurement',
          grade: (ctx && ctx.grade) || 'א',
          strand: 'מדידות',
          widget: 'ruler',
          ruler: ruler,
          remediationId: 'ruler_nonzero_start',
          remediationNote: 'סופרים את הרווחים מנקודת ההתחלה עד הסוף, לא את המספר האחרון.',
        };
      },
    },
    ruler_tick_count: {
      id: 'ruler_tick_count',
      strand: 'measure',
      skill: 'measurement',
      defaultGrade: 'א',
      topicPrefix: 'מדידת אורך',
      labelHe: 'ספירת שנתות במקום רווחים',
      misconceptionHe: 'ספירת הקווים (השנתות) כולל 0 במקום ספירת יחידות האורך.',
      remediationHe: 'סופרים כל רווח שלם בין שתי שנתות סמוכות, או כל קובייה אחת.',
      buildDrill: function (ctx) {
        const length = ctx && ctx.ruler && ctx.ruler.length > 0 ? clampInt(ctx.ruler.length, 3, 8) : 4;
        const ruler = normalizeRuler({ unit: 'cm', length: length, start: 0 });
        return {
          prompt: 'מה אורך העצם בסרגל בס״מ? (ספרו רווחים שלמים)',
          answer: ruler.length,
          hint: 'מתחילים מ־0 וסופרים כל רווח שלם עד סוף העצם.',
          he: 'תיקון מדידת אורך',
          skill: 'measurement',
          grade: (ctx && ctx.grade) || 'א',
          strand: 'מדידות',
          widget: 'ruler',
          ruler: ruler,
          remediationId: 'ruler_tick_count',
          remediationNote: 'סופרים רווחים שלמים, לא את מספר הקווים.',
        };
      },
    },
    clock_hand_swap: {
      id: 'clock_hand_swap',
      strand: 'measure',
      skill: 'measurement',
      defaultGrade: 'א',
      topicPrefix: 'שעון אנלוגי',
      labelHe: 'קריאת מחוג השעות והדקות',
      misconceptionHe: 'בלבול בין המחוג הקצר (שעות) למחוג הארוך (דקות), או קריאת שעה לא מדויקת.',
      remediationHe: 'המחוג הקצר מראה תמיד את השעה; כשהארוך על 12 זו שעה שלמה.',
      buildDrill: function (ctx) {
        const hour = ctx && ctx.clock && ctx.clock.hour ? normalizeClock(ctx.clock).hour : 4;
        const clock = normalizeClock({ hour: hour, minute: 0 });
        return {
          prompt: 'איזו שעה שלמה מראה השעון? (כתבו מספר מ־1 עד 12)',
          answer: clock.hour,
          hint: 'בדקו לאיזה מספר מצביע המחוג הקצר.',
          he: 'תיקון קריאת שעון',
          skill: 'measurement',
          grade: (ctx && ctx.grade) || 'א',
          strand: 'מדידות',
          widget: 'clock',
          clock: clock,
          remediationId: 'clock_hand_swap',
          remediationNote: 'המחוג הקצר מראה את השעה והארוך על 12 מראה שעה שלמה.',
        };
      },
    },
    unit_conversion_factor: {
      id: 'unit_conversion_factor',
      strand: 'measure',
      skill: 'measurement',
      defaultGrade: 'ד',
      topicPrefix: 'יחידות אורך',
      labelHe: 'המרת יחידות מידה',
      misconceptionHe: 'שימוש בגורם המרה שגוי (10 במקום 100 או 1,000) או כפל במקום חילוק.',
      remediationHe: 'זוכרים את היחס: 1 מטר = 100 ס״מ, 1 ק״ג = 1,000 גרם, 1 שעה = 60 דקות.',
      buildDrill: function (ctx) {
        const promptText = String((ctx && ctx.prompt) || '');
        if (/ק״ג|גרם/.test(promptText)) {
          const val = 3;
          return {
            prompt: 'כמה גרם יש ב־' + val + ' ק״ג?',
            answer: convertUnits(val, 'ק״ג', 'גרם'),
            hint: 'בכל 1 ק״ג יש 1,000 גרם.',
            he: 'תיקון המרת משקל',
            skill: 'measurement',
            grade: (ctx && ctx.grade) || 'ד',
            strand: 'מדידות',
            remediationId: 'unit_conversion_factor',
            remediationNote: '1 ק״ג = 1,000 גרם: כופלים ב־1,000 כשעוברים ליחידה קטנה יותר.',
          };
        }
        if (/ליטר|מ״ל/.test(promptText)) {
          const val = 2;
          return {
            prompt: 'כמה מ״ל יש ב־' + val + ' ליטר?',
            answer: convertUnits(val, 'ליטר', 'מ״ל'),
            hint: 'בכל 1 ליטר יש 1,000 מ״ל.',
            he: 'תיקון המרת נפח',
            skill: 'measurement',
            grade: (ctx && ctx.grade) || 'ד',
            strand: 'מדידות',
            remediationId: 'unit_conversion_factor',
            remediationNote: '1 ליטר = 1,000 מ״ל.',
          };
        }
        if (/דקות|שע/.test(promptText)) {
          const val = 2;
          return {
            prompt: 'כמה דקות יש ב־' + val + ' שעות?',
            answer: convertUnits(val, 'שעות', 'דקות'),
            hint: 'בכל שעה יש 60 דקות.',
            he: 'תיקון המרת זמן',
            skill: 'measurement',
            grade: (ctx && ctx.grade) || 'ג',
            strand: 'מדידות',
            remediationId: 'unit_conversion_factor',
            remediationNote: '1 שעה = 60 דקות.',
          };
        }
        const meters = 3;
        return {
          prompt: 'כמה ס״מ יש ב־' + meters + ' מטרים?',
          answer: convertUnits(meters, 'מטרים', 'ס״מ'),
          hint: 'בכל מטר יש 100 ס״מ.',
          he: 'תיקון המרת אורך',
          skill: 'measurement',
          grade: (ctx && ctx.grade) || 'ד',
          strand: 'מדידות',
          remediationId: 'unit_conversion_factor',
          remediationNote: '1 מטר = 100 ס״מ: מיחידה גדולה לקטנה כופלים.',
        };
      },
    },
    area_perimeter_confusion: {
      id: 'area_perimeter_confusion',
      strand: 'measure',
      skill: 'measurement',
      defaultGrade: 'ג',
      topicPrefix: 'שטח מלבן',
      labelHe: 'הבחנה בין שטח להיקף',
      misconceptionHe: 'חישוב היקף (סכום צלעות) כשנדרש שטח (אורך × רוחב), או להפך.',
      remediationHe: 'היקף הוא סכום כל הצלעות מסביב; שטח מלבן הוא מספר המשבצות בפנים (אורך × רוחב).',
      buildDrill: function (ctx) {
        const promptText = String((ctx && ctx.prompt) || '');
        const askPerim = /היקף/.test(promptText) && !/שטח/.test(promptText);
        if (askPerim) {
          return {
            prompt: 'מלבן שצלעותיו 5 ס״מ ו־3 ס״מ. מהו ההיקף שלו בס״מ?',
            answer: perimeter([5, 3, 5, 3]),
            hint: 'מחברים את כל ארבע הצלעות: 5 + 3 + 5 + 3.',
            he: 'תיקון היקף מלבן',
            skill: 'measurement',
            grade: (ctx && ctx.grade) || 'ב',
            strand: 'מדידות',
            remediationId: 'area_perimeter_confusion',
            remediationNote: 'היקף = סכום כל הצלעות מסביב (לא כפל).',
          };
        }
        return {
          prompt: 'מלבן שאורכו 5 ס״מ ורוחבו 3 ס״מ. מהו השטח שלו בסמ״ר?',
          answer: rectArea(5, 3),
          hint: 'שטח מלבן = אורך × רוחב (5 × 3).',
          he: 'תיקון שטח מלבן',
          skill: 'measurement',
          grade: (ctx && ctx.grade) || 'ג',
          strand: 'מדידות',
          remediationId: 'area_perimeter_confusion',
          remediationNote: 'שטח מלבן = אורך × רוחב (מספר המשבצות בפנים).',
        };
      },
    },
    money_change_error: {
      id: 'money_change_error',
      strand: 'measure',
      skill: 'measurement',
      defaultGrade: 'ב',
      topicPrefix: 'כסף',
      labelHe: 'חישוב סכום ועודף בכסף',
      misconceptionHe: 'חיבור המחיר והתשלום במקום חיסור, או ספירת מספר המטבעות במקום ערכם.',
      remediationHe: 'עודף = כמה שילמנו פחות מחיר המוצר.',
      buildDrill: function (ctx) {
        const paid = 20;
        const cost = 13;
        return {
          prompt: 'קניתי פריט ב־' + cost + ' ₪ ושילמתי בשטר של ' + paid + ' ₪. כמה ₪ עודף אקבל?',
          answer: change(paid, cost),
          hint: 'עודף הוא ההפרש: ' + paid + ' − ' + cost + '.',
          he: 'תיקון חישוב עודף',
          skill: 'measurement',
          grade: (ctx && ctx.grade) || 'ב',
          strand: 'מדידות',
          remediationId: 'money_change_error',
          remediationNote: 'עודף = תשלום פחות מחיר.',
        };
      },
    },
  });

  function diagnoseMeasureError(entry) {
    if (!entry || typeof entry !== 'object') return null;
    const prompt = String(entry.prompt || '');
    const skill = String(entry.skill || '').toLowerCase();
    const strand = String(entry.strand || '');
    const given = entry.given != null ? Number(entry.given) : (entry.wrongAnswer != null ? Number(entry.wrongAnswer) : NaN);

    let pattern = null;
    if (entry.ruler || entry.widget === 'ruler' || /סרגל|מתחיל בשנתה|קוביות אורך/.test(prompt)) {
      const r = entry.ruler ? normalizeRuler(entry.ruler) : null;
      if ((r && r.start > 0 && Number.isFinite(given) && given === r.start + r.length) || (r && r.start > 0) || /מתחיל בשנתה/.test(prompt)) {
        pattern = MEASURE_ERROR_PATTERNS.ruler_nonzero_start;
      } else {
        pattern = MEASURE_ERROR_PATTERNS.ruler_tick_count;
      }
    } else if (entry.clock || entry.widget === 'clock' || /שעון|מחוג|שעה שלמה|חצי שעה/.test(prompt)) {
      pattern = MEASURE_ERROR_PATTERNS.clock_hand_swap;
    } else if (/שטח|היקף|סמ״ר/.test(prompt) || skill === 'area' || skill === 'perimeter') {
      pattern = MEASURE_ERROR_PATTERNS.area_perimeter_confusion;
    } else if (/עודף|₪|שקלים|אגורות|מטבע/.test(prompt) || skill === 'money') {
      // Decimal money prompts like "18.55 ₪" belong to decimalWorlds when decimal digits are present
      if (!/\d+\.\d+/.test(prompt)) {
        pattern = MEASURE_ERROR_PATTERNS.money_change_error;
      }
    } else if (/ק״ג|גרם|ליטר|מ״ל|מ״מ|ס״מ|מטרים|מטר|ק״מ|דקות|שעות/.test(prompt) || skill === 'measurement' || skill === 'measure' || strand === 'measure' || strand === 'מדידות') {
      if (!/כשבר עשרוני|\d+\.\d+/.test(prompt)) {
        pattern = MEASURE_ERROR_PATTERNS.unit_conversion_factor;
      }
    }

    if (!pattern) return null;
    const drill = pattern.buildDrill(entry);
    return {
      patternId: pattern.id,
      strand: pattern.strand,
      grade: entry.grade || drill.grade || pattern.defaultGrade,
      topicPrefix: pattern.topicPrefix,
      labelHe: pattern.labelHe,
      misconceptionHe: pattern.misconceptionHe,
      remediationHe: pattern.remediationHe,
      drill: drill,
    };
  }

  return {
    UNITS: UNITS,
    familyOf: familyOf,
    convert: convert,
    coinsTotal: coinsTotal,
    change: change,
    normalizeRuler: normalizeRuler,
    renderRulerHtml: renderRulerHtml,
    bindRuler: bindRuler,
    normalizeClock: normalizeClock,
    clockHandAngle: clockHandAngle,
    renderClockHtml: renderClockHtml,
    bindClock: bindClock,
    convertUnits: convertUnits,
    rectArea: rectArea,
    perimeter: perimeter,
    escapeHtml: escapeHtml,
    clampInt: clampInt,
    MEASURE_ERROR_PATTERNS: MEASURE_ERROR_PATTERNS,
    diagnoseMeasureError: diagnoseMeasureError,
  };
});
