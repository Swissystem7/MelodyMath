// MelodyMath — FocusHuntScreen: "צייד התווים", a short focus game, grades א׳–ו׳.
//
// The child picks a grade, presses start, and finds every copy of one target
// note on the board before the clock runs out. Every tile is a real button
// (Tab + Enter/Space work), the target is read out in the prompt, and the
// clock is text, not only a bar. With music on, the target note plays at the
// start and a soft tap sound follows each find or miss. The best score per
// grade stays on this device only. Logic: src/lib/music/focusHunt.js.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_FOCUS_HUNT_SCREEN = api;
  if (typeof document !== 'undefined' && document.getElementById('fhCard')) api.mount(document.getElementById('fhCard'));
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const FH = root.MM_FOCUS_HUNT || require('../lib/music/focusHunt.js');
  const JAM = root.MM_JAM || require('./jamKit.js');
  const GAME = 'focusHunt';
  const BEST_KEY = 'mm.focusHunt.best.v1';
  const TICK_MS = 250;

  function storageOf(storage) {
    if (storage) return storage;
    try { return root.localStorage || null; } catch (e) { return null; }
  }

  function loadBest(storage) {
    const s = storageOf(storage);
    if (!s) return {};
    try {
      const raw = JSON.parse(s.getItem(BEST_KEY) || '{}');
      const out = {};
      if (raw && typeof raw === 'object') Object.keys(raw).forEach(function (k) { const v = Number(raw[k]); if (/^[1-6]$/.test(k) && Number.isFinite(v) && v >= 0) out[k] = v; });
      return out;
    } catch (e) { return {}; }
  }

  // Saves the score when it beats the grade's best. Returns { best, isNew }.
  function saveBest(grade, points, storage) {
    const best = loadBest(storage), key = String(grade), prev = best[key] || 0;
    if (!(points > prev)) return { best: prev, isNew: false };
    best[key] = points;
    const s = storageOf(storage);
    try { if (s) s.setItem(BEST_KEY, JSON.stringify(best)); } catch (e) { /* private mode: keep playing */ }
    return { best: points, isNew: true };
  }

  function createState(grade, showMusic, best) {
    return { grade: FH.levelFor(grade).grade, round: null, showMusic: showMusic !== false, best: best || {}, newBest: false, seed: 1 };
  }

  function start(state, seed) {
    const s = Number(seed) || (state.seed + 1);
    return Object.assign({}, state, { round: FH.createRound(state.grade, s), seed: s, newBest: false });
  }

  function renderHtml(state) {
    const e = JAM.esc;
    const r = state.round;
    const grades = FH.LEVELS.map(function (l) {
      const on = l.grade === state.grade;
      return '<button type="button" class="jam-pad fh-grade" data-act="grade" data-grade="' + l.grade + '" aria-pressed="' + on + '"' + (r && r.status === 'play' ? ' disabled' : '') + '>' + e(l.he) + '</button>';
    }).join('');
    const best = state.best[String(state.grade)] || 0;
    let board = '';
    if (r) {
      board = '<p class="jam-prompt">מצאו את כל ה<b>' + e(r.target) + '</b> · נמצאו <bdi dir="ltr">' + r.hits + '/' + r.total + '</bdi></p>' +
        '<p class="fh-clock" role="timer" aria-live="off">⏱ <span data-fh-clock>' + FH.secondsLeft(r) + '</span> שניות</p>' +
        '<div class="fh-board" role="group" aria-label="לוח התווים">' + r.tiles.map(function (t, i) {
          const done = r.status !== 'play';
          return '<button type="button" class="jam-pad fh-tile' + (t.found ? ' jam-lit' : '') + '" data-act="tile" data-tile="' + i + '"' +
            (t.found || done ? ' disabled' : '') + ' aria-label="' + e(t.he) + (t.found ? ', נמצא' : '') + '">' + e(t.he) + '</button>';
        }).join('') + '</div>';
      if (r.status !== 'play') {
        board += '<p class="fh-result">ניקוד: <b><bdi dir="ltr">' + FH.score(r) + '</bdi></b> · דיוק: <bdi dir="ltr">' + Math.round(FH.accuracy(r) * 100) + '%</bdi>' +
          (state.newBest ? ' · 🏆 שיא חדש!' : '') + '</p>';
      }
    }
    const playing = r && r.status === 'play';
    return '<div class="jam-head"><span class="tag">משחק ריכוז · כיתות א׳–ו׳</span>' + JAM.musicToggleHtml(state.showMusic) + '</div>' +
      '<h3>🎯 צייד התווים</h3>' +
      '<p>משחק קצר לחימום הריכוז: מוצאים את כל התווים שמבקשים, לפני שהזמן נגמר. טעות מורידה קצת נקודות — עדיף לבדוק לפני שמקישים.</p>' +
      '<div class="jam-row" role="group" aria-label="בחירת כיתה">' + grades + '</div>' +
      '<p class="fh-best">השיא שלכם בכיתה ' + e(FH.levelFor(state.grade).he) + ': <bdi dir="ltr">' + best + '</bdi></p>' +
      '<div class="jam-row"><button type="button" data-act="start"' + (playing ? ' disabled' : '') + '>' + (r ? '▶ סבב חדש' : '▶ מתחילים') + '</button></div>' +
      board +
      '<p class="jam-msg ' + (r && (r.status === 'won' || r.last === 'hit') ? 'good' : (r && (r.status === 'timeout' || r.last === 'miss') ? 'soft' : '')) + '" role="status" aria-live="polite">' + (r ? e(FH.messageFor(r)) : '') + '</p>';
  }

  function mount(el) {
    JAM.registerTapVoices();
    let state = createState(1, JAM.loadShowMusic(GAME), loadBest());
    let timer = null, lastAt = 0, playing = null;
    function now() { return root.performance && root.performance.now ? root.performance.now() : Date.now(); }
    function stopClock() { if (timer) root.clearInterval(timer); timer = null; }
    function stopSound() { if (playing && playing.stop) playing.stop(); playing = null; }
    function draw(focusSel) {
      el.innerHTML = renderHtml(state);
      const f = focusSel && el.querySelector(focusSel);
      if (f && f.focus) f.focus();
    }
    function finish() {
      stopClock();
      const r = state.round;
      const saved = saveBest(state.grade, FH.score(r));
      state = Object.assign({}, state, { best: loadBest(), newBest: saved.isNew });
      draw('.jam-msg');
      if (state.showMusic) JAM.feedback(r.status === 'won');
    }
    function onTick() {
      const t = now(), dt = t - lastAt;
      lastAt = t;
      state = Object.assign({}, state, { round: FH.tick(state.round, dt) });
      if (state.round.status !== 'play') { finish(); return; }
      const c = el.querySelector('[data-fh-clock]');
      if (c) c.textContent = String(FH.secondsLeft(state.round));
    }
    el.addEventListener('click', function (ev) {
      const b = ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!b || b.disabled) return;
      const act = b.getAttribute('data-act');
      if (act === 'grade') { state = Object.assign(createState(Number(b.getAttribute('data-grade')), state.showMusic, state.best), { seed: state.seed }); draw('[data-grade="' + state.grade + '"]'); return; }
      if (act === 'music') { state = Object.assign({}, state, { showMusic: !state.showMusic }); JAM.saveShowMusic(GAME, state.showMusic); draw('[data-act="music"]'); return; }
      if (act === 'start') {
        stopClock(); stopSound();
        state = start(state, Math.floor(now()) + state.seed);
        draw('[data-tile="0"]');
        lastAt = now();
        timer = root.setInterval(onTick, TICK_MS);
        if (state.showMusic) { const hz = FH.hzOf(state.round.target); if (hz) playing = JAM.playNotes([{ at: 0, voice: 'woodBar', hz: hz }]); }
        return;
      }
      if (act === 'tile') {
        const i = b.getAttribute('data-tile');
        state = Object.assign({}, state, { round: FH.tap(state.round, i) });
        if (state.round.status !== 'play') { finish(); return; }
        draw('[data-tile="' + i + '"]:not([disabled])') ;
        if (!el.contains(root.document && root.document.activeElement)) { const next = el.querySelector('.fh-tile:not([disabled])'); if (next) next.focus(); }
        if (state.showMusic) JAM.feedback(state.round.last === 'hit');
      }
    });
    JAM.stopWhenHidden(el, function () { stopClock(); stopSound(); if (state.round && state.round.status === 'play') { state = Object.assign({}, state, { round: null }); draw(); } });
    draw();
    return { get state() { return state; } };
  }

  return { GAME: GAME, BEST_KEY: BEST_KEY, loadBest: loadBest, saveBest: saveBest, createState: createState, start: start, renderHtml: renderHtml, mount: mount };
});
