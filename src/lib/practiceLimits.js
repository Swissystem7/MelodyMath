// MelodyMath — home practice settings (Refs #665).
//
// A parent or teacher picks the times tables, division on or off, and the
// practice minutes a day. Settings stay on this device. They only narrow the
// practice: a table the grade gate keeps closed stays closed, and the child
// is never left with no table at all. Nothing here reads the clock: the day
// and the minutes come in as arguments, and the child never sees them.
// The tables and division are picked in the listening card (ListenMode.js), which
// announces a change with EVENT; the minutes have no screen yet.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_PRACTICE_LIMITS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function deepFreeze(o) {
    Object.keys(o).forEach(function (k) { if (o[k] && typeof o[k] === 'object') deepFreeze(o[k]); });
    return Object.freeze(o);
  }

  const DATA = deepFreeze({
    defaults: {
      tables: [2, 3, 4, 5, 6, 7, 8, 9, 10],
      division: true,
      dailyMinutes: 0,
    },
    minute_options: [0, 10, 15, 20, 30],
    extend_minutes: 10,
    strings_he: {
      section_title: 'הגדרות תרגול בבית',
      section_lead: 'בוחרים מה הילד/ה מתרגל/ת וכמה זמן ביום. ההגדרות נשמרות רק במכשיר הזה.',
      tables_label: 'אילו לוחות כפל בתרגול',
      division_label: 'לכלול שאלות חילוק',
      minutes_label: 'זמן תרגול ביום',
      minutes_off: 'בלי הגבלה',
      minutes_n: '{n} דקות',
      locked_note: 'לוח שעדיין נעול לפי הכיתה יישאר נעול גם אם מסמנים אותו',
      saved: 'נשמר',
      stop_title: 'סיימנו להיום 🎵',
      stop_body: 'עבודה יפה! אפשר לחזור לתרגל מחר.',
      stop_extend: 'מבוגר/ת? עוד 10 דקות',
      need_one_table: 'צריך לבחור לפחות לוח אחד',
    },
  });

  const LIMITS_KEY = 'mm-practice-limits-v1';
  const USAGE_KEY = 'mm-practice-usage-v1';
  const EVENT = 'mm-practice-limits';
  const DAY = /^\d{4}-\d{2}-\d{2}$/;
  const MINUTE_MS = 60000;

  function defaultStorage() {
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (e) { /* private mode */ }
    return null;
  }

  // null when nothing usable is stored
  function read(storage, key) {
    const ls = storage || defaultStorage();
    if (!ls) return null;
    try {
      return JSON.parse(ls.getItem(key));
    } catch (e) {
      return null;
    }
  }

  function write(storage, key, value) {
    const ls = storage || defaultStorage();
    if (ls) {
      try { ls.setItem(key, JSON.stringify(value)); } catch (e) { /* quota */ }
    }
    return value;
  }

  function plain(raw) { return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}; }

  // A whole number, also from a form field ('7'); anything else is null.
  function whole(v) {
    const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
    return Number.isInteger(n) ? n : null;
  }

  function normalize(raw) {
    const src = plain(raw);
    const picked = (Array.isArray(src.tables) ? src.tables : []).map(whole);
    const tables = DATA.defaults.tables.filter(function (t) { return picked.indexOf(t) >= 0; });
    const minutes = whole(src.dailyMinutes);
    return {
      tables: tables.length ? tables : DATA.defaults.tables.slice(),
      division: typeof src.division === 'boolean' ? src.division : DATA.defaults.division,
      dailyMinutes: DATA.minute_options.indexOf(minutes) >= 0 ? minutes : 0,
    };
  }

  function load(storage) { return normalize(read(storage, LIMITS_KEY)); }
  function save(storage, limits) { return write(storage, LIMITS_KEY, normalize(limits)); }

  // The tables the grade gate already opens, narrowed to the chosen ones.
  function allowedFactors(limits, gateFactors) {
    const open = Array.isArray(gateFactors) ? gateFactors : [];
    const tables = normalize(limits).tables;
    const both = open.filter(function (f) { return tables.indexOf(f) >= 0; });
    return both.length ? both : open.slice();
  }

  function divisionAllowed(limits) { return normalize(limits).division; }

  // Today's log { date, ms, extraMinutes }; another day, or a broken log, starts at 0.
  function today(log, todayISO) {
    const src = plain(log);
    const same = src.date === todayISO;
    const amount = function (v) { return same && Number.isFinite(v) && v > 0 ? v : 0; };
    return { date: todayISO, ms: amount(src.ms), extraMinutes: amount(src.extraMinutes) };
  }

  function addUsage(log, todayISO, ms) {
    const t = today(log, todayISO);
    if (Number.isFinite(ms) && ms > 0) t.ms += ms;
    return t;
  }

  function minutesToday(log, todayISO) { return today(log, todayISO).ms / MINUTE_MS; }

  function extendToday(log, todayISO, minutes) {
    const t = today(log, todayISO);
    const more = minutes === undefined ? DATA.extend_minutes : minutes;
    if (Number.isFinite(more) && more > 0) t.extraMinutes += more;
    return t;
  }

  function shouldStop(log, todayISO, limits) {
    const daily = normalize(limits).dailyMinutes;
    return daily > 0 && minutesToday(log, todayISO) >= daily + today(log, todayISO).extraMinutes;
  }

  function loadUsage(storage) {
    const raw = plain(read(storage, USAGE_KEY));
    return today(raw, typeof raw.date === 'string' && DAY.test(raw.date) ? raw.date : '');
  }
  function saveUsage(storage, log) { return write(storage, USAGE_KEY, today(log, plain(log).date)); }

  return {
    DATA: DATA,
    LIMITS_KEY: LIMITS_KEY,
    EVENT: EVENT,
    USAGE_KEY: USAGE_KEY,
    normalize: normalize,
    load: load,
    save: save,
    allowedFactors: allowedFactors,
    divisionAllowed: divisionAllowed,
    addUsage: addUsage,
    minutesToday: minutesToday,
    extendToday: extendToday,
    shouldStop: shouldStop,
    loadUsage: loadUsage,
    saveUsage: saveUsage,
  };
});
