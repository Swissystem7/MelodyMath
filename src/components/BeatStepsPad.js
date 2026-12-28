// MelodyMath — the beats inside a question of the song home (grade א׳).
//
// What the child gets: a strip of beats and a drum. The strip plays the numbers
// of the question, the drum plays the part that is missing, and counting the
// beats gives the answer. Which beats belong to which question is decided in
// src/lib/music/beatSteps.js; the questions, the answers and the text hint stay
// where they were.
//
//   the first two questions of a round — the beats are open: build it
//   the next ones — closed; a mistake or «רמז» opens them: fade
//   after a mistake — a question of the same kind comes back later in the round,
//   without beats, so the child does it alone: silence
//
// Everything that sounds is also seen, so the strip works with the sound off.
// SongHome.js calls mount(), help() and answered(); without them it is unchanged.
((root, factory) => {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_BEAT_STEPS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';
  const PLANS = typeof module === 'object' && module.exports ? require('../lib/music/beatSteps') : root.MM_BEAT_PLAN;
  const OPEN_AT_START = 2;
  const HOLD_AFTER_BEATS = 2, HOLD_AFTER_SHOWING = 3; // how much longer the card stays before the next question
  const CSS = 'src/components/beatSteps.css';
  const twins = new WeakSet();
  let now = null;

  const quiet = () => !!(root.__mmAudioMuted || (typeof loadAccess === 'function' && loadAccess().quiet));
  function sound(cell) {
    if (quiet() || typeof playVoice !== 'function' || typeof getSharedAudioContext !== 'function') return;
    const ac = getSharedAudioContext();
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume();
    const [voice, hz] = PLANS.VOICE[cell.g];
    playVoice(ac, voice, cell.hz || hz, ac.currentTime + 0.02, null, { dur: cell.ten ? 0.4 : 0.2, gain: cell.g === 'quiet' ? 0.12 : 0.26 });
  }

  // Said, not read: the question in words a voice can say.
  function spoken(prompt) {
    return String(prompt).replace(/☐/g, 'כמה').replace(/\?$/, '').replace(/=\s*$/, 'שווה כמה').replace(/=/g, 'שווה').replace(/\+/g, 'ועוד')
      .replace(/(\d)\s*[-−–]\s*(\d)/g, '$1 פחות $2').replace(/[🥁♪👏•✋]/gu, '').replace(/\s+/g, ' ').trim();
  }

  const POINTS = { 3: '50,8 94,88 6,88', 4: '14,14 86,14 86,86 14,86', 5: '50,6 95,39 78,92 22,92 5,39', 6: '27,10 73,10 96,50 73,90 27,90 4,50' };
  function shapeHtml(spec) {
    const pts = (spec.shape === 'מלבן' ? '4,24 96,24 96,76 4,76' : POINTS[spec.sides]).split(' ').map((p) => p.split(',').map(Number));
    const marks = pts.map(([x, y], i) => {
      const [x2, y2] = pts[(i + 1) % pts.length];
      return spec.corners ? `<circle class="bs-c" data-i="${i}" cx="${x}" cy="${y}" r="7"/>` : `<line class="bs-c" data-i="${i}" x1="${x}" y1="${y}" x2="${x2}" y2="${y2}"/>`;
    }).join('');
    return `<svg class="bs-poly ${spec.corners ? 'corners' : ''}" viewBox="-6 -4 112 108" aria-hidden="true"><polygon points="${pts.join(' ')}"/>${marks}</svg>`;
  }
  // Bars of ten: the eye sees a full ten, and what goes past it starts a new bar.
  function stripHtml(spec) {
    let i = 0;
    return spec.rows.map((r) => {
      const bars = [];
      for (let k = 0; k < r.cells.length; k += 10) bars.push(r.cells.slice(k, k + 10));
      const who = r.coin ? `<b class="bs-who coin">${r.coin} ₪</b>` : r.who ? `<b class="bs-who">${r.who}</b>` : '';
      return `<span class="bs-row${who ? ' has-who' : ''}">${who}<span class="bs-bars">${bars.map((bar) => `<span class="bs-bar">${bar.map((c) => `<i class="bs-c g-${c.g}${c.ten ? ' ten' : ''}${c.does ? ` ${c.does}` : ''}${c.label ? ' num' : ''}" data-i="${i++}">${c.label || (c.ten ? '10' : !c.does && c.n ? c.n : '')}</i>`).join('')}</span>`).join('')}</span></span>`;
    }).join('');
  }

  function mount(card, item, where) {
    const spec = PLANS.plan(item), at = (where && where.at) || 0, round = (where && where.round) || [];
    if (now) now.gone = true;
    now = null;
    if (!spec || !card) return null;
    const doc = card.ownerDocument, home = card.getRootNode();
    if (home.querySelector && !home.querySelector(`link[href="${CSS}"]`)) {
      const css = doc.createElement('link');
      css.rel = 'stylesheet';
      css.href = CSS;
      home.appendChild(css);
    }
    const box = doc.createElement('div');
    const many = spec.rows.some((r) => r.cells.length > 10 && !r.cells[0].ten);
    box.className = `bs bs-${spec.kind}${many ? ' bs-many' : ''} shut`;
    card.querySelector('.q')?.classList.add('bs-q');
    const drum = root.MM_SONG_ART ? `<svg viewBox="0 0 120 120" aria-hidden="true">${root.MM_SONG_ART.ART.drum}</svg>` : '🥁';
    box.innerHTML = `<div class="bs-top"><button type="button" class="bs-read" aria-label="להקריא את השאלה">🔊</button><p class="bs-say">${spec.say}</p><button type="button" class="bs-again" aria-label="לשמוע הכול מההתחלה">↻</button></div><div class="bs-play"><button type="button" class="bs-drum" aria-label="לתופף פַּעֲמָה אחת">${drum}</button><div class="bs-strip" dir="ltr" role="img" aria-label="רצועת פְעָמוֹת. בכל נקישה בתוף מצטרפת עוד אחת.">${spec.kind === 'shape' ? shapeHtml(spec) : stripHtml(spec)}</div></div>`;
    card.insertBefore(box, card.querySelector('.ans'));
    const cells = spec.rows.flatMap((r) => r.cells).map((c, i) => ({ ...c, el: box.querySelector(`[data-i="${i}"]`), done: false }));
    const todo = cells.filter((c) => c.does);
    const pad = { item, spec, box, cells, misses: 0, tens: 0, used: false, gone: false, timer: 0, shut: () => box.classList.contains('shut') };
    now = pad;
    const alive = () => !pad.gone && box.isConnected !== false;
    const pace = cells.length > 10 ? 250 : cells.some((c) => c.ten) ? 420 : 330;

    function hit(cell, silent) {
      if (!cell.el) return;
      cell.el.classList.add('hit');
      setTimeout(() => cell.el.classList.remove('hit'), 220);
      if (!silent) sound(cell);
      if (countsTens && cell.ten && !cell.said) { cell.said = true; cell.el.textContent = String((pad.tens += 10)); }
    }
    // Big drums are counted as they sound: 10, 20, 30.
    const countsTens = spec.count === 'all';
    // One beat after another. Leaving the question stops it: the next beat is only set once this one played.
    function run(list, each, then) {
      clearTimeout(pad.timer);
      let i = 0;
      const step = () => {
        if (!alive()) return;
        if (i >= list.length) { if (then) then(); return; }
        each(list[i], i);
        i++;
        pad.timer = setTimeout(step, pace);
      };
      step();
    }
    const ready = () => { box.classList.toggle('wait', todo.some((c) => !c.done)); };
    // What sounds before the child joins in: all beats that are already there. A beat that will be silenced sounds first.
    function start() {
      cells.forEach((c) => { c.done = false; c.el.classList.remove('done', 'off', 'counted'); if (c.n && c.does) c.el.textContent = ''; if (c.ten) { c.said = false; c.el.textContent = '10'; } });
      pad.tens = 0;
      box.classList.remove('wait', 'full');
      box.querySelectorAll('.bs-n').forEach((n) => n.remove());
      run(cells.filter((c) => c.does !== 'play'), (c) => hit(c), ready);
    }
    function mark(c) {
      c.done = true;
      c.el.classList.add(c.does === 'mute' ? 'off' : 'done');
      if (c.n) c.el.textContent = String(c.n);
      hit(c, c.does === 'mute');
    }
    // The drum: the next beat that is missing. Beats are silenced from the end, like taking away.
    function tap() {
      if (!alive()) return;
      const left = todo.filter((c) => !c.done);
      if (!left.length) { again(); return; }
      if (!box.classList.contains('wait')) { clearTimeout(pad.timer); ready(); }
      const c = left[0].does === 'mute' ? left[left.length - 1] : left[0];
      mark(c);
      if (left.length === 1) { box.classList.remove('wait'); box.classList.add('full'); pad.timer = setTimeout(() => { if (alive()) again(); }, 700); }
    }
    // The whole phrase once more; what was silenced stays silent.
    function again() { run(cells, (c) => { if (!(c.does === 'mute' && c.done) && (!c.does || c.done)) hit(c); }, ready); }
    // The way to the answer, counted out loud on the beats.
    function show() {
      open(true);
      todo.forEach((c) => { if (c.n) c.el.textContent = String(c.n); if (!c.done) { c.done = true; c.el.classList.add(c.does === 'mute' ? 'off' : 'done'); } });
      box.classList.remove('wait');
      const counted = spec.count === 'tapped' ? todo : spec.count === 'left' ? cells.filter((c) => c.does !== 'mute') : spec.count === 'hole' ? todo : cells;
      let n = 0;
      run(counted, (c) => {
        n += c.ten && spec.count !== 'tapped' ? 10 : 1;
        if (spec.count === 'hole') { if (c === counted[counted.length - 1]) c.el.textContent = String(spec.value); } else if (spec.kind !== 'shape') c.el.textContent = String(n);
        c.el.classList.add('counted');
        hit(c, c.does === 'mute');
      });
    }
    function open(still) {
      box.classList.remove('shut');
      pad.used = true;
      if (!still) start();
    }
    pad.open = open;
    pad.show = show;
    // After a mistake the same kind of question comes back, with other numbers and without beats.
    pad.later = () => {
      const spot = Math.min(at + 2, round.length - 1);
      if (spot <= at || typeof itemsForGrade !== 'function') return;
      const fits = root.MM_SONG_HOME ? root.MM_SONG_HOME.fits : () => true;
      const pool = itemsForGrade('א').filter((it) => it.skill === item.skill && fits(it) && !round.some((q) => q.id === it.id));
      const other = PLANS.twin(item, pool);
      if (!other) return;
      const alone = { ...other };
      twins.add(alone);
      round[spot] = alone;
    };

    box.querySelector('.bs-drum').onclick = tap;
    box.querySelector('.bs-again').onclick = start;
    const read = box.querySelector('.bs-read');
    read.hidden = quiet() || typeof speakHebrew !== 'function';
    read.onclick = () => speakHebrew(`${spoken(item.prompt)}?${pad.shut() ? '' : ` ${spec.say}`}`);
    const tip = card.querySelector('.tip');
    if (tip) { const text = tip.onclick; tip.onclick = (e) => { if (pad.shut()) open(); else text.call(tip, e); }; }
    if (at < OPEN_AT_START && !twins.has(item)) open();
    return pad;
  }

  // The first help after a mistake is the beats. False: there are none here, so the text hint comes.
  function help() {
    if (!now) return false;
    now.box.querySelector('.bs-say').innerHTML = `<b class="bs-not">עוֹד לֹא.</b> ${now.spec.say}`;
    now.open();
    now.later();
    return true;
  }
  // Called once for every answer. Says how much longer the card should stay before the next question.
  function answered(right) {
    const pad = now;
    if (!pad) return 1;
    if (!right) {
      pad.misses++;
      if (pad.misses < 2) return 1;
      pad.show();
      return HOLD_AFTER_SHOWING;
    }
    clearTimeout(pad.timer);
    pad.box.classList.remove('wait');
    if (!pad.spec.equation || (!pad.used && pad.spec.equation.replace(/\s/g, '') === String(pad.item.prompt).replace('?', pad.item.answer).replace(/\s/g, ''))) return pad.used ? HOLD_AFTER_BEATS : 1;
    pad.box.classList.remove('shut');
    pad.box.querySelector('.bs-say').innerHTML = `<b class="bs-eq" dir="ltr">${pad.spec.equation}</b>`;
    return HOLD_AFTER_BEATS;
  }

  return { OPEN_AT_START, mount, help, answered, spoken };
});
