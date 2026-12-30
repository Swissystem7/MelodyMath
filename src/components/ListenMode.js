// MelodyMath — ListenMode screen (Refs #665): times-table facts by ear.
//
// A card next to the times-table groove opens a dark screen with two big
// buttons, pause and end, and nothing to read: a bar of groove, the question,
// time to say the answer aloud, the answer. It asks only the tables that the
// grade already opens. No answer is recorded and nothing is saved.
// Speech goes through src/lib/access.js; the groove through jamKit.
// The runner and renderHtml are tested in Node.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_LISTEN_SCREEN = api;
  if (typeof document !== 'undefined' && document.getElementById('lmCard')) api.mount(document.getElementById('lmCard'));
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const L = root.MM_LISTEN_MODE || require('../lib/listenMode.js');
  const LIMITS = root.MM_PRACTICE_LIMITS || require('../lib/practiceLimits.js');
  const G = root.MM_GROOVE || require('../lib/music/groove.js');
  const JAM = root.MM_JAM || require('./jamKit.js');
  const TTG = root.MM_TIMES_TABLE_GROOVE || require('./TimesTableGroove.js');
  const ACCESS = typeof root.speakHebrew === 'function' ? root : require('../lib/access.js');
  const GATE = typeof root.coreTablesMastered === 'function' ? root : require('../lib/mastery.js');
  const BANK = typeof root.allItems === 'function' ? root : require('../lib/banks.js');
  const T = L.DATA.strings_he;
  const BPM = 100;
  // A browser may never report the end of a sentence; then the session goes on.
  const SPEAK_MAX_MS = 8000;
  const SONG_KEY = 'mm-song-v1'; // the song home keeps the child's answers here

  function safeStorage() {
    try { return root.localStorage || null; } catch (e) { return null; }
  }

  // The tables this grade opens: all of them from grade ד׳; before that the
  // others wait until 2, 4, 5 and 10 are mastered (src/lib/mastery.js).
  function openFactors(store) {
    let grade = null;
    let history = [];
    try {
      grade = store.getItem('mm-grade');
      history = Object.values(JSON.parse(store.getItem(SONG_KEY)).hist).flat();
    } catch (e) { /* nothing saved yet */ }
    const all = ['ד', 'ה', 'ו'].indexOf(grade) >= 0 || GATE.coreTablesMastered(history, BANK.allItems());
    return LIMITS.allowedFactors(LIMITS.load(store), all ? TTG.FACTORS : GATE.CORE_TABLES);
  }

  // Plays the steps of each fact in turn. io: groove(item, bars) -> ms,
  // speak(text, done), stop(), finished(count). A pause starts the same fact
  // again, so the question is heard once more.
  function createRunner(items, prefs, io) {
    let i = 0;
    let step = 0;
    let turn = 0;
    let timer = null;
    function halt() { turn += 1; clearTimeout(timer); io.stop(); }
    function go() {
      if (i >= items.length) { io.finished(items.length); return; }
      const s = L.plan(items[i], prefs)[step];
      if (!s) { i += 1; step = 0; go(); return; }
      turn += 1;
      const mine = turn;
      const next = function () {
        if (mine !== turn) return;
        clearTimeout(timer);
        step += 1;
        go();
      };
      if (s.type === 'speak') {
        timer = setTimeout(function () { io.stop(); next(); }, SPEAK_MAX_MS);
        io.speak(s.text, next);
      } else timer = setTimeout(next, s.type === 'groove' ? io.groove(items[i], s.bars) : s.ms);
    }
    return { start: go, pause: halt, resume: function () { step = 0; go(); }, end: halt };
  }

  // For an adult: which tables, and whether the groove card asks division too.
  function settingsHtml(limits) {
    const e = JAM.esc;
    const W = LIMITS.DATA.strings_he;
    const set = LIMITS.normalize(limits);
    return '<details class="lm-set"><summary>' + e(W.section_title) + '</summary>' +
      '<p>' + e(W.tables_label) + '</p><div class="jam-row" role="group" aria-label="' + e(W.tables_label) + '">' +
      LIMITS.DATA.defaults.tables.map(function (t) {
        return '<button type="button" class="secondary ttg-f" data-act="table" data-table="' + t + '" aria-pressed="' + (set.tables.indexOf(t) >= 0) + '"><bdi dir="ltr">×' + t + '</bdi></button>';
      }).join('') + '</div>' +
      '<div class="jam-row"><button type="button" class="secondary" data-act="division" aria-pressed="' + set.division + '">' + e(W.division_label) + '</button></div>' +
      '<p class="lm-note" role="status">' + e(W.locked_note) + '. נשמר רק במכשיר הזה.</p></details>';
  }

  function renderHtml(limits) {
    const e = JAM.esc;
    return '<div class="jam-head"><span class="tag">בלי מסך · כיתות ב׳–ד׳</span></div>' +
      '<h3>🎧 ' + e(T.card_title) + '</h3><p>' + e(T.card_lead) + '</p>' +
      '<div class="jam-row"><button type="button" class="secondary" data-act="play" aria-describedby="lmMsg">' + e(T.start) + '</button></div>' +
      '<p class="jam-msg" id="lmMsg" role="status" aria-live="polite"></p>' +
      settingsHtml(limits) +
      '<dialog class="lm-run" aria-label="' + e(T.card_title) + '">' +
      '<button type="button" class="secondary lm-btn" data-act="pause">' + e(T.pause) + '</button>' +
      '<button type="button" class="secondary lm-btn lm-end" data-act="end">' + e(T.end) + '</button></dialog>';
  }

  function mount(el) {
    const store = safeStorage();
    const synth = root.speechSynthesis;
    let runner = null;
    let paused = false;
    let playing = null;
    let lock = null;
    el.innerHTML = renderHtml(LIMITS.load(store));
    const startBtn = el.querySelector('[data-act="play"]');
    const pauseBtn = el.querySelector('[data-act="pause"]');
    const msg = el.querySelector('#lmMsg');
    const screen = el.querySelector('.lm-run');

    function prefs() {
      const p = ACCESS.loadAccess(store);
      return { wait: p.wait, quiet: p.quiet || !!root.__mmAudioMuted };
    }
    function status() { return L.available(prefs(), synth && synth.getVoices ? synth.getVoices() : []); }
    // The button is off, with the reason, when there is nothing to hear.
    function refresh() {
      const s = status();
      if (startBtn.disabled === !s.ok && msg.dataset.reason === String(s.reason)) return;
      startBtn.disabled = !s.ok;
      msg.dataset.reason = String(s.reason);
      msg.textContent = s.reason === 'quiet' ? T.quiet_on : s.reason ? T.no_voice : '';
    }

    function hush() {
      if (playing) playing.stop();
      playing = null;
      ACCESS.cancelSpeech();
    }
    const io = {
      groove: function (item, bars) {
        const groove = G.buildGroove(item.a, BPM, bars);
        const voice = JAM.instrument(TTG.pick().instrument, 'drumHigh').voice;
        playing = JAM.playNotes(TTG.groovePlan({ factor: item.a, k: bars, groove: groove }, voice, [], true));
        return groove.beats.length * groove.beatMs + 300;
      },
      speak: function (text, done) { ACCESS.speakHebrew(text, { onEnd: done }); },
      stop: hush,
      finished: function (n) { close(T.done.replace('{n}', n)); },
    };

    // A phone that goes to sleep stops talking, so ask it to stay awake.
    function stayAwake() {
      const w = root.navigator && root.navigator.wakeLock;
      if (!w) return;
      const mine = runner;
      w.request('screen').then(function (l) { if (runner === mine) lock = l; else l.release(); }).catch(function () { /* not allowed */ });
    }

    function start() {
      refresh();
      if (startBtn.disabled || runner) return;
      hush();
      // iOS only lets a page talk later if it already spoke inside a tap.
      try { synth.speak(new root.SpeechSynthesisUtterance('')); } catch (e) { /* no speech */ }
      msg.textContent = '';
      paused = false;
      pauseBtn.textContent = T.pause;
      if (screen.showModal) screen.showModal(); else screen.setAttribute('open', '');
      pauseBtn.focus();
      runner = createRunner(L.buildSession(openFactors(store), Date.now() & 0x7fffffff), prefs(), io);
      stayAwake();
      runner.start();
    }
    function close(text) {
      if (!runner) return;
      const was = runner;
      runner = null;
      was.end();
      if (lock) lock.release();
      lock = null;
      if (screen.close) screen.close(); else screen.removeAttribute('open');
      msg.textContent = text || '';
      startBtn.focus();
    }

    // One table always stays chosen.
    function change(b, act) {
      const limits = LIMITS.load(store);
      const note = el.querySelector('.lm-note');
      if (act === 'division') limits.division = !limits.division;
      else {
        const t = Number(b.getAttribute('data-table'));
        const on = limits.tables.indexOf(t) >= 0;
        if (on && limits.tables.length === 1) { note.textContent = LIMITS.DATA.strings_he.need_one_table; return; }
        limits.tables = on ? limits.tables.filter(function (x) { return x !== t; }) : limits.tables.concat(t);
      }
      const saved = LIMITS.save(store, limits);
      b.setAttribute('aria-pressed', String(act === 'division' ? saved.division : saved.tables.indexOf(Number(b.getAttribute('data-table'))) >= 0));
      note.textContent = LIMITS.DATA.strings_he.saved + '.';
      if (typeof root.dispatchEvent === 'function' && root.Event) root.dispatchEvent(new root.Event(LIMITS.EVENT));
    }

    el.addEventListener('click', function (ev) {
      const b = ev.target.closest ? ev.target.closest('[data-act]') : null;
      const act = b && b.getAttribute('data-act');
      if (act === 'table' || act === 'division') { change(b, act); return; }
      if (act === 'play') start();
      else if (act === 'end') close();
      else if (act === 'pause' && runner) {
        paused = !paused;
        pauseBtn.textContent = paused ? T.resume : T.pause;
        if (paused) runner.pause(); else runner.resume();
      }
    });
    // Escape, or the phone's back button, closes the dialog itself.
    screen.addEventListener('close', function () { close(); });
    // Voices arrive late in some browsers, and quiet mode is switched elsewhere on the page.
    if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', refresh);
    if (root.document) root.document.addEventListener('click', function () { setTimeout(refresh, 0); });
    JAM.stopWhenHidden(el, function () { close(); });
    refresh();
    return { start: start, close: close, refresh: refresh, get running() { return !!runner; } };
  }

  return { SPEAK_MAX_MS: SPEAK_MAX_MS, openFactors: openFactors, createRunner: createRunner, renderHtml: renderHtml, mount: mount };
});
