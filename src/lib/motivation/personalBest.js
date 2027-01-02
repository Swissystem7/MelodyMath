// MelodyMath — PersonalBestEncore: an encore when the child beats their own best (#591).
// Competence and choice, not outside prizes (Ryan, Rigby & Przybylski 2006,
// https://doi.org/10.1007/s11031-006-9051-8); praise the strategy, never "smart"
// (Mueller & Dweck 1998, https://doi.org/10.1037/0022-3514.75.1.33).
// A run is one topic step {correct, total, hintsUsed}, kept per child and topic.
// Best = higher accuracy, or the same accuracy with fewer hints. The encore is
// "השיר שלי" (streak.js, read only) on the child's instrument, plus a beat and a drone.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_PERSONAL_BEST = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const STORAGE_KEY = 'mm.personalBest.v1';
  const FALLBACK_LEAD = 'piano';

  let storageRef = null;
  function getStorage() {
    if (storageRef) return storageRef;
    try { if (typeof localStorage !== 'undefined') return localStorage; } catch (e) { /* private */ }
    return null;
  }
  function isPlainObject(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }
  function isValidRun(v) {
    return isPlainObject(v) && Number.isFinite(v.acc) && Number.isFinite(v.h);
  }
  function sanitizeStore(raw) {
    if (!isPlainObject(raw)) return {};
    const clean = {};
    Object.entries(raw).forEach(function (entry) {
      const kidMap = entry[1];
      if (!isPlainObject(kidMap)) return;
      const cleanKid = {};
      Object.entries(kidMap).forEach(function (tEntry) {
        if (isValidRun(tEntry[1])) cleanKid[tEntry[0]] = tEntry[1];
      });
      clean[entry[0]] = cleanKid;
    });
    return clean;
  }
  function load() {
    const s = getStorage();
    try {
      const p = s && JSON.parse(s.getItem(STORAGE_KEY) || 'null');
      return sanitizeStore(p);
    } catch (e) { return {}; }
  }
  function save(all) {
    const s = getStorage();
    if (s) { try { s.setItem(STORAGE_KEY, JSON.stringify(all)); } catch (e) { /* ignore */ } }
  }
  function setStorage(s) { storageRef = s; }

  // Higher accuracy wins; at the same accuracy, fewer hints win. No best yet → nothing to beat.
  function isNewBest(prev, run) {
    if (!isValidRun(prev) || !isValidRun(run)) return false;
    if (run.acc !== prev.acc) return run.acc > prev.acc;
    return run.h < prev.h;
  }

  function toRun(r) {
    const rawTotal = Number(r && r.total);
    const rawCorrect = Number(r && r.correct);
    const rawHints = Number(r && r.hintsUsed);
    const total = Number.isFinite(rawTotal) ? Math.max(0, rawTotal) : 0;
    const correct = Number.isFinite(rawCorrect) ? Math.min(total, Math.max(0, rawCorrect)) : 0;
    const h = Number.isFinite(rawHints) ? Math.max(0, rawHints) : 0;
    return { acc: total > 0 ? Math.round(correct / total * 1000) / 1000 : 0, h: h };
  }

  // Records a run of one child in one topic; returns {run, prev, isNew, first}.
  // commit false only reports the comparison, so a failed check does not save.
  function recordRun(kid, topic, result, commit) {
    const k = String(kid || 'me'), t = String(topic || 'topic');
    const run = toRun(result);
    const rawTotal = Number(result && result.total);
    if (!Number.isFinite(rawTotal) || rawTotal <= 0) return { run: run, prev: null, isNew: false, first: false };
    const all = load();
    const mine = all[k] || (all[k] = {});
    const prev = mine[t] || null;
    const isNew = isNewBest(prev, run);
    if (commit !== false && (!prev || isNew)) { mine[t] = run; save(all); }
    return { run: run, prev: prev, isNew: isNew, first: !prev };
  }
  function bestFor(kid, topic) { const m = load()[String(kid || 'me')]; return (m && m[String(topic || 'topic')]) || null; }

  // Strategy feedback by the music way the step was solved with (banks.js M1-M14).
  const STRATEGY = {
    M1: 'ספרת פַּעֲמָה אחת לכל דבר',
    M2: 'השתמשת בקבוצות שוות',
    M3: 'מילאת את התיבה בחלקים',
    M4: 'חיפשת איפה המקצבים נפגשים',
    M5: 'סידרת צלילים מנמוך לגבוה',
    M6: 'מצאת את הדגם שחוזר',
    M7: 'צעדת ופנית בקצב',
    M8: 'מדדת זמן בפְעָמוֹת',
    M9: 'השווית צלילים לפי היחס ביניהם',
    M10: 'פירקת לעשרות ויחידות',
    M11: 'ספרת וסידרת את הנתונים',
    M12: 'מדדת ביחידות שוות',
    M13: 'פירקת את השיר לחלקים',
    M14: 'עברת קודקוד אחרי קודקוד',
  };
  function strategyLine(mechanism, run, prev) {
    const how = STRATEGY[mechanism] || 'עבדת צעד אחרי צעד ובדקת';
    const less = prev && run && run.acc === prev.acc && run.h < prev.h ? ', והפעם עם פחות רמזים' : '';
    return 'שיא חדש שלך! ' + how + less + '. 🎶';
  }

  // The encore: the child's song on the child's instrument, plus a beat and a
  // drone from the first two families that are not the lead's own.
  function data() {
    if (root && typeof root.instrumentById === 'function') return root;
    try { return require('../instruments.js'); } catch (e) { return null; }
  }
  function mine() {
    if (root && root.MM_MY_INSTRUMENT) return root.MM_MY_INSTRUMENT;
    try { return require('../myInstrument.js'); } catch (e) { return null; }
  }
  function encorePlan(song, opts) {
    const o = opts || {}, d = data(), my = mine();
    const lead = my ? my.instrumentFor(o.fallback || FALLBACK_LEAD, null, o.storage) : (o.fallback || FALLBACK_LEAD);
    const leadX = d && d.instrumentById(lead);
    const fams = d ? d.FAMILIES.filter(function (f) { return !leadX || f !== leadX.family; }).slice(0, 2) : [];
    const backing = fams.map(function (f) { const x = d.byFamily(f)[0]; return x ? { id: x.id, family: f } : null; }).filter(Boolean);
    const rawSong = Array.isArray(song) ? song : [];
    const phrases = rawSong.filter(function (p) { return p && Array.isArray(p.notes) && p.notes.length > 0; });
    const len = phrases.reduce(function (n, p) { return n + p.notes.length; }, 0);
    return { lead: lead, leadFamily: leadX ? leadX.family : null, backing: backing, phrases: phrases, beats: Math.max(4, len) };
  }
  // First phrase and bar go to the audio clock now; stop() clears the rest (#801).
  function playEncore(plan, S, delay, timer) {
    if (!plan || !S || typeof S.playPhrase !== 'function') return null;
    const T = timer || { set: function (f, ms) { return setTimeout(f, ms); }, clear: function (id) { clearTimeout(id); } };
    const rawDelay = Number(delay);
    const d0 = Number.isFinite(rawDelay) ? Math.max(0, rawDelay) : 0;
    const parts = [];
    let t = d0;
    const phrases = Array.isArray(plan.phrases) ? plan.phrases : [];
    phrases.forEach(function (p) {
      const notes = Array.isArray(p.notes) ? p.notes : [];
      const durs = Array.isArray(p.durations) ? p.durations : [];
      parts.push({ at: t, p: p, inst: plan.lead });
      t += notes.length * 0.03 + durs.reduce(function (a, b) { return a + (Number.isFinite(b) ? b : 0); }, 0) + 0.3;
    });
    const rawBeats = Number(plan.beats);
    const n = Number.isFinite(rawBeats) ? Math.max(0, rawBeats) : 4;
    const backing = Array.isArray(plan.backing) ? plan.backing : [];
    for (let b = 0; b < n; b += 4) {
      const k = Math.min(4, n - b), at = d0 + b * 0.4, notes = [], durs = [];
      for (let i = 0; i < k; i++) { notes.push(i ? 196.00 : 130.81); durs.push(0.37); }
      if (backing[0]) parts.push({ at: at, p: { notes: notes, durations: durs }, inst: backing[0].id });
      if (backing[1]) parts.push({ at: at, p: { notes: [(b / 4) % 2 ? 196.00 : 130.81], durations: [k * 0.4 - 0.03] }, inst: backing[1].id });
    }
    const out = [], timers = [];
    let stopped = false;
    function play(x, wait) { out.push(S.playPhrase(x.p, x.inst, null, wait)); }
    parts.forEach(function (x) {
      if (x.at <= d0) play(x, x.at);
      else timers.push(T.set(function () { if (!stopped) play(x, 0); }, Math.round(x.at * 1000)));
    });
    return {
      out: out,
      seconds: Math.max(t, d0 + n * 0.4),
      stop: function () { stopped = true; timers.forEach(function (id) { T.clear(id); }); timers.length = 0; },
    };
  }

  return { STORAGE_KEY, STRATEGY, isNewBest, recordRun, bestFor, strategyLine, encorePlan, playEncore, setStorage };
});
