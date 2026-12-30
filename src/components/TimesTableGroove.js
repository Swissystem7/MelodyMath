// MelodyMath — TimesTableGroove screen (#591, owner proposal 2/5).
//
// A times-table column is a rhythmic groove: steady beats with every
// factor-th beat accented and carrying the running product (4, 8, 12, ...).
// The groove stops before the k-th accent and the child completes factor × k
// by touch. Every third question is the same groove read as division (grade
// ד׳): how many accented groups fill the beats. One method only: M2.
// Tabla is the default timbre; every M2 instrument is there from the
// start (#717: no unlocks, timbre only). Every 3 right answers in a row add a layer to
// the groove (bass, melody, harmony); a wrong answer restarts the count,
// keeps the layers and plays no punishment sound. With the music switch off
// the same question is a plain skip-counting row with no sound.
// Each fact fades from groove to memory on its own (src/lib/music/fadeLadder.js):
// the whole groove, then only the steps from an anchor (×1, ×2, ×5, ×10), then
// nothing to lean on. A wrong answer brings the groove back.
// State functions and renderHtml are pure and tested in Node.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_TIMES_TABLE_GROOVE = api;
  if (typeof document !== 'undefined' && document.getElementById('ttgCard')) api.mount(document.getElementById('ttgCard'));
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const G = root.MM_GROOVE || require('../lib/music/groove.js');
  const STREAK = root.MM_STREAK || require('../lib/music/streak.js');
  const JAM = root.MM_JAM || require('./jamKit.js');
  const LADDER = root.MM_FADE_LADDER || require('../lib/music/fadeLadder.js');
  const LIMITS = root.MM_PRACTICE_LIMITS || require('../lib/practiceLimits.js');
  const SAY = LADDER.DATA.strings_he;
  const MY = root.MM_MY_INSTRUMENT || require('../lib/myInstrument.js');
  const GAME = 'timesTableGroove';
  const FACTORS = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const BPM = 100;
  // Tabla first; all the other M2 timbres are open from the start (#717).
  const START_INSTRUMENT = 'tabla';
  // Only instruments whose primary way for multiplication is M2 (dosage rule 4).
  const INST = typeof root.forTopic === 'function' ? root : require('../lib/instruments.js');
  const INSTRUMENTS = INST.forTopic('multiplication').map(function (x) { return x.id; }).filter(function (id) { return id !== START_INSTRUMENT; });
  const LAYER_HE = { bass: 'בס', melody: 'מנגינה', harmony: 'הרמוניה' };
  const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];

  // Question n of a column: k cycles 1..10 in a fixed spread order; every
  // third question asks the division form of the same groove.
  const K_ORDER = [7, 3, 9, 5, 1, 8, 4, 10, 6, 2];
  // A few facts at a time, so each comes back soon enough to move up the ladder.
  const AT_ONCE = 4;
  function nextK(ladder, factor, n, last) {
    const open = K_ORDER.filter(function (k) { return !LADDER.isRemembered(ladder, LADDER.factKey(factor, k)); });
    const set = open.length ? open.slice(0, AT_ONCE) : K_ORDER;
    const k = set[n % set.length];
    return k === last && set.length > 1 ? set[(n + 1) % set.length] : k;
  }
  function question(factor, n, fixedK, noDivision) {
    const k = fixedK || K_ORDER[n % K_ORDER.length];
    const groove = G.buildGroove(factor, BPM, k);
    const stop = G.stopAt(groove, k);
    const division = n % 3 === 2 && !noDivision;
    return {
      factor: factor, k: k, n: n, division: division, groove: groove, played: stop.played,
      answer: division ? k : stop.answer,
      he: division ? 'כמה קבוצות של ' + factor + ' יש ב־' + stop.answer + '?' : stop.question + ' = ?',
    };
  }

  // Four answer buttons: the answer and its nearest wrong neighbours.
  function choices(q) {
    const a = q.answer;
    const step = q.division ? 1 : q.factor;
    const set = [a, a + step, a - step, a + (q.division ? 2 : 1)].filter(function (x, i, arr) { return x > 0 && arr.indexOf(x) === i; });
    if (set.length < 4) set.push(a + 2 * step);
    return set.slice(0, 4).sort(function (x, y) { return x - y; });
  }

  // The child's instrument (#679) when this screen has it. No locks (#717):
  // every times-table timbre is open from the start; an instrument this
  // screen has no voice for is only named, and tabla plays instead.
  function pick() {
    const id = MY.getMyInstrument();
    const ok = !id || [START_INSTRUMENT].concat(INSTRUMENTS).indexOf(id) >= 0;
    return { instrument: ok && id ? id : START_INSTRUMENT, lockedPick: ok ? null : id };
  }

  // How much of the groove this question still gets: 1 all of it, 2 from the anchor, 3 none.
  // A division question is always the whole groove, and an anchor fact has no shorter way.
  function stageFor(ladder, q) {
    if (q.division) return 1;
    const stage = LADDER.stageOf(ladder, LADDER.factKey(q.factor, q.k));
    return stage === 2 && LADDER.anchorPlan(q.factor, q.k).steps === 0 ? 3 : stage;
  }

  function createState(opts) {
    const o = opts || {};
    const limits = LIMITS.normalize(o.limits);
    const factor = [o.factor, 4, limits.tables[0]].find(function (f) { return FACTORS.indexOf(f) >= 0 && limits.tables.indexOf(f) >= 0; });
    const ladder = o.ladder || LADDER.initialLadder();
    const n = o.n || 0;
    const q = question(factor, n, nextK(ladder, factor, n), !limits.division);
    return {
      limits: limits, ladder: ladder, stage: stageFor(ladder, q), tried: false,
      factor: factor, n: n, q: q, showMusic: o.showMusic !== false,
      streak: o.streak || STREAK.initialStreak(),
      instrument: o.instrument || START_INSTRUMENT, lockedPick: o.lockedPick || null, status: 'asking', message: '', sound: null,
    };
  }

  function answer(state, value) {
    if (state.status === 'right') return Object.assign({}, state, { sound: null });
    const q = state.q;
    const right = Number(value) === q.answer;
    const r = STREAK.recordAnswer(state.streak, right);
    // Only the first try of a multiplication question moves its fact on the ladder.
    const key = LADDER.factKey(q.factor, q.k);
    const counts = !q.division && !state.tried;
    const was = LADDER.stageOf(state.ladder, key);
    const knew = LADDER.isRemembered(state.ladder, key);
    const ladder = counts ? LADDER.record(state.ladder, key, right) : state.ladder;
    const now = LADDER.stageOf(ladder, key);
    if (!right && state.stage > 1) {
      // The help comes back at once, for this very question.
      const stage = stageFor(ladder, q) < state.stage ? stageFor(ladder, q) : 1;
      return Object.assign({}, state, { ladder: ladder, tried: true, stage: stage, streak: r.state, status: 'retry', message: 'עוד לא. ' + (state.showMusic ? SAY.back_one : 'הנה עוד עזרה') + '.', sound: null });
    }
    if (!right) {
      const hint = q.division ? 'ספרו את הפְעָמוֹת המודגשות: כל אחת סוגרת קבוצה של ' + q.factor + '.' : 'ספרו בדילוגים של ' + q.factor + ' עד הפַּעֲמָה המודגשת ה־' + q.k + '.';
      return Object.assign({}, state, { ladder: ladder, tried: true, streak: r.state, status: 'retry', message: 'עוד לא. ' + hint, sound: null });
    }
    let message = (q.division ? q.answer + ' קבוצות. ' : q.factor + ' × ' + q.k + ' = ' + q.answer + '. ') + 'נכון!';
    if (r.layerAdded) message += ' נוספה שכבה לשיר: ' + LAYER_HE[r.layerAdded] + '.';
    if (!knew && LADDER.isRemembered(ladder, key)) message += ' ' + SAY.remembered.replace('{factor}', q.factor).replace('{k}', q.k) + '.';
    else if (now > was) message += ' ' + (now === 3 || LADDER.anchorPlan(q.factor, q.k).steps === 0 ? SAY.promoted_3 : SAY.promoted) + '.';
    return Object.assign({}, state, { ladder: ladder, streak: r.state, status: 'right', message: message, sound: r.layerAdded ? 'layer' : 'right' });
  }

  function next(state, factor) {
    const f = factor || state.factor;
    const n = factor ? 0 : state.n + 1;
    const q = question(f, n, nextK(state.ladder, f, n, factor ? null : state.q.k), !state.limits.division);
    return Object.assign({}, state, { factor: f, n: n, q: q, stage: stageFor(state.ladder, q), tried: false, status: 'asking', message: '', sound: null });
  }

  // The groove as notes: a soft click on every beat, the instrument on each
  // accent, then one more voice per earned layer. withAnswer adds the
  // completing accent (played after a right answer).
  function groovePlan(q, voice, layers, withAnswer) {
    const beat = 60 / BPM;
    const beats = q.groove.beats.filter(function (b) { return withAnswer ? b.index <= q.factor * q.k : b.index < q.factor * q.k; });
    const notes = [];
    const has = function (l) { return (layers || []).indexOf(l) >= 0; };
    beats.forEach(function (b, i) {
      const at = i * beat;
      notes.push({ at: at, voice: 'woodClick', hz: 1800, beat: b.index });
      if (!b.accent) return;
      const g = b.index / q.factor;
      notes.push({ at: at, voice: voice, hz: 330, beat: b.index, accent: true });
      if (has('bass')) notes.push({ at: at, voice: 'drumLow' });
      if (has('melody')) notes.push({ at: at, voice: 'woodBar', hz: PENTA[(g - 1) % PENTA.length] });
      if (has('harmony')) notes.push({ at: at, voice: 'keys', hz: PENTA[(g + 1) % PENTA.length] });
    });
    return notes;
  }

  // Stage 2: the anchor, then one group of clicks and one accent for every step.
  function anchorNotes(q, voice, withAnswer) {
    const plan = LADDER.anchorPlan(q.factor, q.k);
    const beat = 60 / BPM;
    const notes = [{ at: 0, voice: voice, hz: 330, beat: plan.path[0], accent: true }];
    for (let i = 1; i <= plan.steps; i++) {
      const last = i === plan.steps;
      for (let b = 1; b <= q.factor; b++) {
        const at = ((i - 1) * q.factor + b) * beat;
        if (!last || b < q.factor || withAnswer) notes.push({ at: at, voice: 'woodClick', hz: 1800, beat: b === q.factor ? plan.path[i] : 0 });
      }
      if (!last || withAnswer) notes.push({ at: i * q.factor * beat, voice: voice, hz: 330, beat: plan.path[i], accent: true });
    }
    return notes;
  }

  // What the child leans on at stage 2 and 3: the steps from the anchor, or nothing.
  function helpFor(state) {
    const q = state.q;
    if (state.stage === 3) return { hint: state.showMusic ? SAY.stage3_hint : 'מה התשובה?', cells: [] };
    const plan = LADDER.anchorPlan(q.factor, q.k);
    const text = plan.direction === 'down' ? SAY.stage2_hint_down : SAY.stage2_hint;
    return { hint: text.replace('{anchor}', plan.path[0]).replace('{factor}', q.factor), cells: plan.path.slice(0, -1) };
  }

  function renderHtml(state) {
    const e = JAM.esc;
    const on = state.showMusic;
    const q = state.q;
    const inst = JAM.instrument(state.instrument, 'drumHigh');
    const help = state.stage > 1 ? helpFor(state) : null;
    const factors = LIMITS.normalize(state.limits).tables.map(function (f) {
      return '<button type="button" class="secondary ttg-f" data-act="factor" data-factor="' + f + '" aria-pressed="' + (f === state.factor) + '"><bdi dir="ltr">×' + f + '</bdi></button>';
    }).join('');
    // The beats before the stop, in groups of `factor`; accents show their product.
    const cells = q.played.map(function (b) {
      return '<span class="ttg-beat' + (b.accent ? ' acc' : '') + '" data-beat="' + b.index + '">' + (b.accent ? b.product : '·') + '</span>';
    }).join('') + '<span class="ttg-beat acc ask" data-beat="' + q.factor * q.k + '">' + (state.status === 'right' ? q.factor * q.k : '?') + '</span>';
    const goal = state.status === 'right' ? q.factor * q.k : '?';
    const shortRow = help && help.cells.length ? '<div class="ttg-beats" role="img" aria-label="' + e(help.hint) + '">' + help.cells.map(function (p) {
      return '<span class="ttg-beat acc" data-beat="' + p + '">' + p + '</span><span class="ttg-step" aria-hidden="true">→</span>';
    }).join('') + '<span class="ttg-beat acc ask" data-beat="' + q.factor * q.k + '">' + goal + '</span></div>' : '';
    const summary = LADDER.columnSummary(state.ladder || LADDER.initialLadder(), state.factor);
    const row = help ? shortRow + '<p class="jam-free">' + e(help.hint) + '</p>' : on ? '<div class="ttg-beats" role="img" aria-label="' + q.played.length + ' פְעָמוֹת, כל ' + q.factor + ' מודגשת">' + cells + '</div>'
      : '<p class="ttg-plain"><bdi dir="ltr">' + q.played.filter(function (b) { return b.accent; }).map(function (b) { return b.product; }).concat(['?']).join(', ') + '</bdi></p>';
    const opts = choices(q).map(function (c) {
      return '<button type="button" class="jam-pad" data-act="answer" data-value="' + c + '"' + (on ? ' data-tap="' + e(inst.voice) + '"' : '') + '>' + c + '</button>';
    }).join('');
    // The child picks in #myInstCard; this screen only says when it has no voice for the pick.
    const lockNote = on && state.lockedPick ? '<p class="jam-free" role="note">🎵 ' + e(JAM.instrument(state.lockedPick).he) +
      ' לא מנגן בלוח הכפל. בינתיים מנגנת ' + e(inst.he) + '.</p>' : '';
    const layers = state.streak.layers.map(function (l) { return LAYER_HE[l]; }).join(' · ');
    return '<div class="jam-head"><span class="tag">פְעָמוֹת מודגשות · כיתות ב׳–ד׳</span>' + JAM.musicToggleHtml(on) + '</div>' +
      '<h3>' + (on ? '🪘 לוח הכפל כשיר קצבי' : 'ספירה בדילוגים') + '</h3>' +
      '<div class="jam-row" role="group" aria-label="עמודה בלוח הכפל">' + factors + '</div>' +
      row + '<p class="jam-prompt"><bdi dir="ltr">' + e(q.he) + '</bdi></p>' +
      '<div class="jam-row" role="group" aria-label="תשובות">' + opts + '</div>' +
      (on && state.stage < 3 ? '<div class="jam-row"><button type="button" class="secondary" data-act="play">▶ נגן את ה־groove</button>' +
        '<button type="button" class="jam-pad" data-tap="' + e(inst.voice) + '" aria-label="הקשה חופשית">🥁 הקישו</button></div>' : '') +
      lockNote + (on && layers ? '<p class="jam-free">שכבות בשיר: ' + e(layers) + '</p>' : '') +
      (summary.remembered ? '<p class="jam-free">' + e(SAY.column_row.replace('{n}', summary.remembered).replace('{factor}', state.factor)) + '.</p>' : '') +
      '<div class="jam-row"><button type="button" class="secondary" data-act="next">שאלה הבאה ←</button></div>' +
      '<p class="jam-msg ' + (state.status === 'right' ? 'good' : state.status === 'retry' ? 'soft' : '') + '" role="status" aria-live="polite">' + e(state.message) + '</p>' +
      (on ? '<details class="teacher-info teacher-only hidden" style="display:none!important;margin-top:8px" role="region" aria-label="מידע למורה"><summary style="cursor:pointer;color:var(--muted);font-size:0.85rem">למורה ▸</summary><div class="teacher-body" style="font-size:0.85rem;color:var(--muted);padding:4px 0">שיטה: M2 (פְעָמוֹת מודגשות ומקובצות) · כיתות ב׳–ד׳ · 100 פְעָמוֹת לדקה · מקור: Das 2023</div></details>' : '');
  }

  function safeStorage() {
    try { return root.localStorage || null; } catch (e) { return null; }
  }

  function mount(el) {
    const store = safeStorage();
    let state = createState(Object.assign({ showMusic: JAM.loadShowMusic(GAME), streak: STREAK.loadStreak(store), ladder: LADDER.load(store), limits: LIMITS.load(store) }, pick()));
    let playing = null;
    JAM.registerTapVoices();
    function stop() { if (playing) playing.stop(); playing = null; }
    function light(n) {
      const s = el.querySelector('[data-beat="' + n.beat + '"]');
      if (s && n.voice === 'woodClick') { s.classList.remove('jam-lit'); void s.offsetWidth; s.classList.add('jam-lit'); }
    }
    function play(withAnswer) {
      stop();
      if (!state.showMusic) return;
      const voice = JAM.instrument(state.instrument, 'drumHigh').voice;
      playing = JAM.playNotes(state.stage > 1 ? anchorNotes(state.q, voice, withAnswer) : groovePlan(state.q, voice, state.streak.layers, withAnswer), light);
    }
    function draw(focusSel) {
      el.innerHTML = renderHtml(state);
      const f = focusSel && el.querySelector(focusSel);
      if (f && f.focus) f.focus();
    }
    el.addEventListener('click', function (ev) {
      const b = ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!b) return;
      const act = b.getAttribute('data-act');
      if (act === 'play') { play(false); return; }
      stop();
      if (act === 'answer') {
        state = answer(state, b.getAttribute('data-value'));
        STREAK.saveStreak(store, state.streak);
        LADDER.save(store, state.ladder);
        state = Object.assign({}, state, pick());
      } else if (act === 'factor') state = next(state, Number(b.getAttribute('data-factor')));
      else if (act === 'next') state = next(state);
      else if (act === 'music') { state = Object.assign({}, state, { showMusic: !state.showMusic }); JAM.saveShowMusic(GAME, state.showMusic); }
      draw('[data-act="' + act + '"]');
      if (state.sound && state.showMusic) play(true);
      state = Object.assign({}, state, { sound: null });
    });
    if (typeof root.addEventListener === 'function') root.addEventListener(MY.EVENT, function () { state = Object.assign({}, state, pick()); draw(); });
    // An adult picked other tables (the settings in the listening card).
    if (typeof root.addEventListener === 'function') root.addEventListener(LIMITS.EVENT, function () {
      stop();
      state = createState(Object.assign({}, state, { limits: LIMITS.load(store), n: 0 }));
      draw();
    });
    JAM.stopWhenHidden(el, stop);
    draw();
    return { get state() { return state; } };
  }

  return { GAME: GAME, FACTORS: FACTORS, INSTRUMENTS: INSTRUMENTS, question: question, choices: choices, createState: createState, pick: pick, answer: answer, next: next, groovePlan: groovePlan, anchorNotes: anchorNotes, nextK: nextK, renderHtml: renderHtml, mount: mount };
});
