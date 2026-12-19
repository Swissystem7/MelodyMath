// MelodyMath — the weekly song of DailyJam (#591, proposal 5/5).
//
// Every day a jam is completed adds one bar to the child's song of the week.
// A missed day deletes nothing; the bars already earned stay. On the 7th day
// of the week the whole song plays. No notifications and no pressure: the
// reward is the child's own music, not points (Deci, Koestner & Ryan 1999,
// cited in the proposal). Dates are 'YYYY-MM-DD' strings read in UTC.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_WEEKLY_SONG = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DAY = 86400000;
  const WEEK_DAYS = 7;
  const STORAGE_KEY = 'mm.review.weeklySong';

  function toDay(date) {
    if (date == null) return null;
    const t = Date.parse(`${String(date).slice(0, 10)}T00:00:00Z`);
    return Number.isFinite(t) ? t : null;
  }
  function fmt(t) { return new Date(t).toISOString().slice(0, 10); }

  // A song starts on weekStart (any date) and spans 7 days.
  function createSong(weekStart) {
    const t = toDay(weekStart);
    return { weekStart: fmt(t === null ? Date.now() : t), bars: [], past: [] };
  }

  // 1-7 inside the song's week, or a number outside that range.
  function dayOfWeek(song, date) {
    const d = toDay(date);
    const start = song && typeof song === 'object' ? toDay(song.weekStart) : null;
    if (d === null || start === null) return null;
    return Math.round((d - start) / DAY) + 1;
  }

  // A completed jam on `date` adds one bar (once per day). A date after the
  // week starts a new song and keeps the finished one in `past`.
  // bar is whatever the jam played that day, e.g. { topics: [...] }.
  function completeDay(song, date, bar) {
    const base = song && typeof song === 'object' ? song : {};
    let s = {
      weekStart: base.weekStart || null,
      bars: Array.isArray(base.bars) ? base.bars.slice() : [],
      past: Array.isArray(base.past) ? base.past.slice() : [],
    };
    let d = dayOfWeek(s, date);
    if (d === null || d < 1) return { song: s, added: false };
    if (d > WEEK_DAYS) {
      const weeks = Math.floor((d - 1) / WEEK_DAYS);
      s.past.push({ weekStart: s.weekStart, bars: s.bars });
      s = { weekStart: fmt(toDay(s.weekStart) + weeks * WEEK_DAYS * DAY), bars: [], past: s.past };
      d = dayOfWeek(s, date);
    }
    const day = fmt(toDay(date));
    if (s.bars.some(function (b) { return b && b.date === day; })) return { song: s, added: false };
    const extra = bar && typeof bar === 'object' ? bar : {};
    s.bars.push(Object.assign({ date: day, day: d }, extra));
    return { song: s, added: true };
  }

  // On day 7 the song plays with every bar earned this week (missed days
  // simply have no bar); on other days nothing plays.
  function songToPlay(song, date) {
    if (!song || typeof song !== 'object' || !Array.isArray(song.bars) || dayOfWeek(song, date) !== WEEK_DAYS || !song.bars.length) return null;
    return { weekStart: song.weekStart, bars: song.bars.slice() };
  }

  function loadSong(storage, weekStart, key) {
    try {
      const raw = storage && typeof storage.getItem === 'function' ? storage.getItem(key || STORAGE_KEY) : null;
      const v = raw ? JSON.parse(raw) : null;
      if (v && typeof v === 'object' && toDay(v.weekStart) !== null && Array.isArray(v.bars)) {
        return {
          weekStart: fmt(toDay(v.weekStart)),
          bars: v.bars.slice(),
          past: Array.isArray(v.past) ? v.past.slice() : [],
        };
      }
    } catch (_e) { /* unreadable storage -> start fresh */ }
    return createSong(weekStart);
  }

  function saveSong(storage, song, key) {
    if (!storage || typeof storage.setItem !== 'function') return false;
    try {
      storage.setItem(key || STORAGE_KEY, JSON.stringify(song));
      return true;
    } catch (_e) {
      return false;
    }
  }

  return {
    WEEK_DAYS: WEEK_DAYS,
    STORAGE_KEY: STORAGE_KEY,
    createSong: createSong,
    dayOfWeek: dayOfWeek,
    completeDay: completeDay,
    songToPlay: songToPlay,
    loadSong: loadSong,
    saveSong: saveSong,
  };
});
