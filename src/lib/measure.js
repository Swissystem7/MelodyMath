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

  // ---- recurring measurement error templates (MM-AUTO-770) ----
  // A measurement mistake that comes back (the same wrong prompt seen twice or
  // more) is matched to one template, and the template builds a fresh, tailored
  // remediation exercise in the very shape the bank uses. The printed sheet
  // carries an anonymous nickname only — never a real name (worksheets.js).
  function errText(err) {
    if (!err || typeof err !== 'object') return '';
    return [err.prompt, err.skill, err.standard, err.he, err.id].filter(Boolean).join(' ');
  }

  function isMeasureError(err) {
    if (!err || typeof err !== 'object') return false;
    if (err.skill === 'decimals' || err.strand === 'decimals') return false;
    if (err.skill === 'measurement' || err.strand === 'מדידות') return true;
    return /מדיד|סרגל|שעון|מטר|ליטר|ק״ג|גרם|אגור|מטבע/.test(errText(err));
  }

  function firstInt(text, fallback, min, max) {
    const m = /(\d+)/.exec(String(text || ''));
    if (!m) return fallback;
    const n = parseInt(m[1], 10);
    if (!Number.isFinite(n) || n < min || n > max) return fallback;
    return n;
  }

  const MEASURE_MISC = {
    ruler: 'סופרים את הרווחים בין השנתות שעל הסרגל, ולא את המספר שלמול סוף העצם.',
    clock: 'המחוג הקצר מראה את השעה; קוראים את המספר שעליו הוא מצביע, לא את המספר הקרוב.',
    unit: 'בכל משפחת יחידות יש יחידת בס אחת: ס״מ = 10 מ״מ, מטר = 100 ס״מ, ק״ג = 1000 גרם.',
    money: 'עודף הוא מה ששילמו פחות המחיר; מחשבים תשלום פחות מחיר.',
  };

  const MEASURE_ERROR_TEMPLATES = [
    {
      id: 'measure-clock-read',
      grade: 'א',
      standard: 'קריאת שעון אנלוגי בשעות שלמות',
      topic: 'שעון אנלוגי בשעות שלמות',
      misconception: MEASURE_MISC.clock,
      match: function (err) { return isMeasureError(err) && /שעון|שעה|שעות|דקות|מחוג/.test(errText(err)); },
      build: function (err) {
        const t = /(\d{1,2}):(\d{2})/.exec(String((err && err.prompt) || ''));
        const clock = normalizeClock(t ? { hour: +t[1], minute: +t[2] } : { hour: 3, minute: 0 });
        const answer = clock.hour + ':' + (clock.minute < 10 ? '0' : '') + clock.minute;
        return {
          grade: 'א', skill: 'measurement', strand: 'מדידות', standard: 'קריאת שעון אנלוגי בשעות שלמות',
          prompt: 'מה השעה בשעון?', answer: answer,
          hint: 'המחוג הקצר מצביע על ' + (clock.minute ? 'בין ' + clock.hour + ' ל־' + (clock.hour % 12 + 1) : String(clock.hour)) + '.',
          widget: 'clock', clock: clock, level: 1,
          he: 'תיקון — שעון', remediation: true, sourceTemplate: 'measure-clock-read',
          misconception: MEASURE_MISC.clock,
        };
      },
    },
    {
      id: 'measure-unit-convert',
      grade: 'ד',
      standard: 'המרת יחידות — אורך, משקל ונפח',
      topic: 'יחידות אורך; זמן בלוח עברי/לועזי',
      misconception: MEASURE_MISC.unit,
      match: function (err) { return isMeasureError(err) && /מטר|ק״מ|קמ|גרם|ק״ג|קג|ליטר|מ״ל|מ״מ|המר/.test(errText(err)); },
      build: function (err) {
        const m = firstInt(errText(err), 2, 1, 9);
        const answer = convertUnits(m, 'מטר', 'ס״מ');
        return {
          grade: 'ד', skill: 'measurement', strand: 'מדידות', standard: 'המרת יחידות — אורך, משקל ונפח',
          prompt: 'כמה ס״מ יש ב־' + m + ' מטרים?', answer: String(answer),
          hint: 'כל מטר הוא 100 ס״מ: ' + m + ' × 100.',
          level: 1, he: 'תיקון — המרת יחידות', remediation: true, sourceTemplate: 'measure-unit-convert',
          misconception: MEASURE_MISC.unit,
        };
      },
    },
    {
      id: 'measure-money-change',
      grade: 'ב',
      standard: 'כסף — סכום בשטרות ובמטבעות, קנייה ועודף בשקלים',
      topic: 'כסף — סכום בשטרות ובמטבעות, קנייה ועודף',
      misconception: MEASURE_MISC.money,
      match: function (err) { return isMeasureError(err) && /₪|ש״ח|שח|אגור|מחיר|עודף|קנייה|מטבע|שטר/.test(errText(err)); },
      build: function (err) {
        const paid = firstInt(errText(err), 20, 10, 50);
        const cost = Math.max(1, paid - 3);
        const answer = change(paid, cost);
        return {
          grade: 'ב', skill: 'measurement', strand: 'מדידות', standard: 'כסף — סכום בשטרות ובמטבעות, קנייה ועודף בשקלים',
          prompt: 'קניתי מוצר ב־' + cost + ' ₪ ושילמתי ' + paid + ' ₪. כמה ₪ עודף?', answer: String(answer),
          hint: 'עודף = תשלום פחות מחיר: ' + paid + ' − ' + cost + '.',
          level: 1, he: 'תיקון — עודף', remediation: true, sourceTemplate: 'measure-money-change',
          misconception: MEASURE_MISC.money,
        };
      },
    },
    {
      id: 'measure-ruler-count',
      grade: 'א',
      standard: 'מדידת אורך ביחידות מתווכות ואז בס״מ',
      topic: 'מדידת אורך (מתווך, ס״מ, סרגל)',
      misconception: MEASURE_MISC.ruler,
      match: function (err) { return isMeasureError(err); },
      build: function (err) {
        const len = firstInt(errText(err), 6, 1, 12);
        const ruler = normalizeRuler({ unit: 'cm', length: len, start: 0 });
        return {
          grade: 'א', skill: 'measurement', strand: 'מדידות', standard: 'מדידת אורך ביחידות מתווכות ואז בס״מ',
          prompt: 'מה האורך בס״מ?', answer: String(len),
          hint: 'סופרים את הרווחים בין השנתות, מתחילת העצם עד סופו.',
          widget: 'ruler', ruler: ruler, level: 1,
          he: 'תיקון — מדידת אורך', remediation: true, sourceTemplate: 'measure-ruler-count',
          misconception: MEASURE_MISC.ruler,
        };
      },
    },
  ];

  function measureRemediationForError(err) {
    if (!isMeasureError(err)) return null;
    const tpl = MEASURE_ERROR_TEMPLATES.find(function (t) { return t.match(err); });
    return tpl ? tpl.build(err) : null;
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
    MEASURE_ERROR_TEMPLATES: MEASURE_ERROR_TEMPLATES,
    measureRemediationForError: measureRemediationForError,
  };
});
