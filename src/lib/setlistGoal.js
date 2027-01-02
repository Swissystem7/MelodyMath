// MelodyMath — SetlistGoal: a small goal for today, built as a song (#591).
//
// Proximal goals (Bandura & Schunk 1981, https://doi.org/10.1037/0022-3514.41.3.586):
// the child picks a short song (4), a song (8) or a long song (12). Every right
// answer in a step with music (the topic's main way) adds one box to the song. Meeting the
// goal plays the whole song on the child's instrument and saves it; a missed goal
// is saved as it is, with no failure message. No timer, no points, nothing locked.
// The next suggestion: two goals met in a row → the next size, two missed → the
// previous one. The child can always pick another size. streak.js is only read.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_SETLIST_GOAL = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STORAGE_KEY = 'mm.setlistGoal.v1';
  const KEEP = 30;
  const GOALS = [
    { id: 'short', he: 'שיר קצר', size: 4 },
    { id: 'song', he: 'שיר', size: 8 },
    { id: 'long', he: 'שיר ארוך', size: 12 },
  ];
  // C-major pentatonic, 12 boxes, ending on the tonic. A goal of n boxes plays
  // the last n notes, so every song (4, 8 or 12) closes on C.
  const MELODY = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 440.00, 392.00, 329.63, 392.00, 293.66, 261.63];

  let storageRef = null;
  let state = { history: [], active: null };

  function getStorage() {
    if (storageRef) return storageRef;
    try { if (typeof localStorage !== 'undefined') return localStorage; } catch (e) { /* private */ }
    return null;
  }
  function load() {
    state = { history: [], active: null };
    const s = getStorage();
    if (!s) return;
    try {
      const p = JSON.parse(s.getItem(STORAGE_KEY) || 'null');
      if (!p || typeof p !== 'object') return;
      const history = Array.isArray(p.history)
        ? p.history.filter(function (e) { return e !== null && typeof e === 'object'; }).slice(-KEEP)
        : [];
      let active = null;
      const a = p.active;
      if (
        a !== null &&
        typeof a === 'object' &&
        !Array.isArray(a) &&
        (Object.getPrototypeOf(a) === Object.prototype || Object.getPrototypeOf(a) === null) &&
        goalById(a.goal) &&
        typeof a.target === 'number' &&
        Number.isFinite(a.target) &&
        a.target > 0 &&
        typeof a.count === 'number' &&
        Number.isFinite(a.count) &&
        a.count >= 0
      ) active = a;
      state = { history: history, active: active };
    } catch (e) { /* ignore */ }
  }
  function save() {
    const s = getStorage();
    if (s) { try { s.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  }
  function setStorage(s) { storageRef = s; load(); }
  // The day turns over at midnight in Israel, not UTC (a UTC key splits an evening session at 02:00/03:00).
  const TZ = 'Asia/Jerusalem';
  function dayKey(now) {
    let d = now == null ? new Date() : new Date(now);
    if (Number.isNaN(d.getTime())) d = new Date();
    // en-CA formats as YYYY-MM-DD.
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }
  function today() { return dayKey(); }

  // #665: only a step with music adds a box. The no-music check at the end (or any plain item) does not.
  function isMusicStep(item) {
    if (!item) return true;
    return !(item.noMusic || item.plain || item.stage === 'plain' || item.musicStage === 'no_music_check');
  }

  function goalById(id) { return GOALS.find(function (g) { return g.id === id; }) || null; }
  function indexOf(id) { return Math.max(0, GOALS.findIndex(function (g) { return g.id === id; })); }

  // Two goals of the same size met in a row → the next size; two missed → the previous.
  function suggestNextGoal(history) {
    const h = (Array.isArray(history) ? history : []).filter(function (e) { return e && goalById(e.goal); });
    if (!h.length) return GOALS[0].id;
    const last = h[h.length - 1], prev = h[h.length - 2];
    const i = indexOf(last.goal);
    if (prev && prev.goal === last.goal && prev.met === last.met) {
      if (last.met) return GOALS[Math.min(i + 1, GOALS.length - 1)].id;
      return GOALS[Math.max(i - 1, 0)].id;
    }
    return last.goal;
  }

  function close() {
    const a = state.active;
    if (!a) return null;
    const entry = { goal: a.goal, target: a.target, count: a.count, met: a.count >= a.target, day: a.day, instrument: a.instrument || null };
    state.history.push(entry);
    if (state.history.length > KEEP) state.history = state.history.slice(-KEEP);
    state.active = null;
    save();
    return entry;
  }

  // A goal from an earlier day is kept as it is (met or not) before today's starts.
  function rollover(day) {
    if (state.active && state.active.day !== (day || today())) close();
    return state.active;
  }

  function start(goalId, opts) {
    const g = goalById(goalId);
    if (!g) return null;
    const o = opts || {};
    if (state.active) close();
    state.active = { goal: g.id, target: g.size, count: 0, day: o.day || today(), instrument: o.instrument || null };
    save();
    return Object.assign({}, state.active);
  }

  // Only right answers in a step with music count. The answer that reaches the target closes the goal as met.
  function recordAnswer(correct, opts) {
    const a = state.active;
    if (!a) return { counted: false, active: null, justMet: false };
    if (!correct || !isMusicStep(opts && opts.item)) return { counted: false, active: Object.assign({}, a), justMet: false };
    a.count += 1;
    if (opts && opts.instrument) a.instrument = opts.instrument;
    if (a.count >= a.target) {
      const entry = close();
      return { counted: true, active: null, justMet: true, song: entry };
    }
    save();
    return { counted: true, active: Object.assign({}, a), justMet: false };
  }

  // The song so far: one note per box on the child's instrument.
  function songPhrase(entry) {
    if (!entry || typeof entry !== 'object') return null;
    const rawCount = Number(entry.count);
    const rawTarget = Number(entry.target);
    if (!Number.isFinite(rawCount) || !Number.isFinite(rawTarget) || rawCount <= 0 || rawTarget <= 0) return null;
    const target = Math.min(MELODY.length, Math.floor(rawTarget));
    if (target <= 0) return null;
    const count = Math.min(Math.floor(rawCount), target);
    if (count <= 0) return null;
    const notes = MELODY.slice(MELODY.length - target).slice(0, count);
    const durations = notes.map(function (_, i) { return i === notes.length - 1 ? 0.5 : 0.25; });
    return { id: 'setlist', name: (goalById(entry.goal) || GOALS[0]).he, notes: notes, durations: durations, instrument: entry.instrument };
  }

  function boxesHtml(a) {
    if (!a) return '';
    const rawTarget = Number(a.target);
    if (!Number.isFinite(rawTarget) || rawTarget <= 0) return '';
    const target = Math.floor(rawTarget);
    if (target <= 0) return '';
    const rawCount = Number(a.count);
    const count = Number.isFinite(rawCount) ? Math.min(Math.max(Math.floor(rawCount), 0), target) : 0;
    let html = '';
    for (let i = 0; i < target; i++) html += '<span class="sg-box' + (i < count ? ' on' : '') + '" aria-hidden="true"></span>';
    return '<div class="sg-boxes" role="img" aria-label="' + count + ' מתוך ' + target + ' תיבות בשיר">' + html + '</div>';
  }
  function pickerHtml(suggested) {
    return GOALS.map(function (g) {
      const on = g.id === suggested;
      return '<button type="button" data-goal="' + g.id + '" aria-pressed="' + on + '">' + g.he + ' · ' + g.size + (on ? ' ⭐ מוצע' : '') + '</button>';
    }).join('');
  }

  function getActive() { return state.active ? Object.assign({}, state.active) : null; }
  function getHistory() { return state.history.slice(); }
  function resetAll() {
    state = { history: [], active: null };
    const s = getStorage();
    if (s) { try { s.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ } }
  }

  load();

  return {
    GOALS, MELODY, TZ, dayKey, isMusicStep, suggestNextGoal, start, recordAnswer, rollover, close, songPhrase,
    boxesHtml, pickerHtml, getActive, getHistory, resetAll, setStorage,
  };
});
