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
  const node = typeof module === 'object' && module.exports;
  const PLANS = node ? require('../lib/music/beatSteps') : root.MM_BEAT_PLAN;
  const PICTURES = node ? require('../lib/music/pictureSteps') : root.MM_PICTURE_PLAN;
  const ROLL = 0.045; // seconds between the ten beats of a big drum
  const OPEN_AT_START = 2;
  const CSS = 'src/components/beatSteps.css';
  const twins = new WeakSet();
  let now = null;

  const quiet = () => !!(root.__mmAudioMuted || (typeof loadAccess === 'function' && loadAccess().quiet));
  function sound(cell) {
    if (cell.silent || quiet() || typeof playVoice !== 'function' || typeof getSharedAudioContext !== 'function') return;
    const ac = getSharedAudioContext();
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume();
    const [voice, hz, dur] = cell.voice || PLANS.VOICE[cell.g], hits = cell.hits || 1;
    for (let k = 0; k < hits; k++) playVoice(ac, voice, cell.hz || hz, ac.currentTime + 0.02 + k * (hits > 2 ? ROLL : 0.13), null, { dur: hits > 2 ? 0.08 : hits > 1 ? 0.12 : dur || 0.2, gain: cell.g === 'quiet' || k % 5 ? 0.14 : 0.26 });
  }

  // Said, not read: the question in words a voice can say. The signs of a pattern are named, its keypad code is not.
  const NAME = { '🥁': 'תוף', '🔔': 'פעמון', '🎺': 'חצוצרה', '⭐': 'כוכב', '🌙': 'ירח', '🔴': 'אדום', '🔵': 'כחול', '🟢': 'ירוק', '🔺': 'משולש', '🟥': 'אדום', '🟩': 'ירוק', '🟦': 'כחול' };
  const named = (s) => s.replace(/\s*\(1=[^)]*\)/, '').replace(/\s*\b[ABC]{2,4}\b/, '').replace(/[🥁🔔🎺⭐🌙🔴🔵🟢🔺🟥🟩🟦]/gu, (e) => ` ${NAME[e]},`).replace(/,\s*—/g, ' —');
  function spoken(prompt) {
    return (/דגם|סדרה/.test(prompt) ? named(prompt) : String(prompt)).replace(/☐/g, 'כמה').replace(/\?$/, '').replace(/=\s*$/, 'שווה כמה').replace(/=/g, 'שווה').replace(/\+/g, 'ועוד')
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
  // A whole ten that is added keeps a line of its own: in 6 + 10 the ten is seen as one full bar.
  function barsOf(cells) {
    const from = cells.findIndex((c) => c.g === 'b'), ten = from > 0 && from < 10 && cells.length - from === 10 && cells.slice(from).every((c) => c.g === 'b');
    const bars = ten ? [cells.slice(0, from)] : [];
    for (let k = ten ? from : 0; k < cells.length; k += 10) bars.push(cells.slice(k, k + 10));
    return bars;
  }
  function stripHtml(spec) {
    let i = 0;
    return spec.rows.map((r) => {
      const bars = barsOf(r.cells);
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
    if (home.querySelector && !home.querySelector('link[href*="beatSteps.css"]')) {
      const css = doc.createElement('link');
      css.rel = 'stylesheet';
      css.href = CSS;
      home.appendChild(css);
    }
    const box = doc.createElement('div');
    const many = spec.rows.some((r) => r.cells.length > 10 && !r.cells[0].ten);
    box.className = `bs bs-${spec.kind}${spec.picture ? ' has-pic' : ''}${many ? ' bs-many' : ''} shut`;
    card.querySelector('.q')?.classList.add('bs-q');
    const drum = root.MM_SONG_ART ? `<svg viewBox="0 0 120 120" aria-hidden="true">${root.MM_SONG_ART.ART.drum}</svg>` : '🥁';
    box.innerHTML = `<div class="bs-top"><button type="button" class="bs-read" aria-label="להקריא את השאלה">🔊</button><p class="bs-say">${spec.say}</p><button type="button" class="bs-again" aria-label="לשמוע הכול מההתחלה">↻</button></div><div class="bs-play"><button type="button" class="bs-drum" aria-label="לתופף פַּעֲמָה אחת">${drum}</button><div class="bs-strip" dir="ltr" role="img" aria-label="רצועת פְעָמוֹת. בכל נקישה בתוף מצטרפת עוד אחת.">${spec.picture ? PICTURES.draw(spec) : spec.kind === 'shape' ? shapeHtml(spec) : stripHtml(spec)}</div></div>`;
    card.insertBefore(box, card.querySelector('.tips') || card.querySelector('.ans'));
    const cells = spec.rows.flatMap((r) => r.cells).map((c, i) => ({ ...c, el: box.querySelector(`[data-i="${i}"]`), done: false }));
    const todo = cells.filter((c) => c.does);
    const pad = { item, spec, box, cells, misses: 0, tens: 0, used: false, gone: false, timer: 0, shut: () => box.classList.contains('shut') };
    now = pad;
    const alive = () => !pad.gone && box.isConnected !== false;
    const pace = item.pace || (cells.some((c) => c.hits > 2) ? 620 : cells.length > 10 ? 250 : 330);
    const heard = cells.filter((c) => !c.silent);
    // What plays when the child is done: the whole phrase, or only the beats that were asked about.
    const phrase = spec.count === 'tapped' && todo.some((c) => c.does === 'pick') ? todo : heard;
    // The walker on the number line stands on the number the last jump reached.
    const stand = (n) => { box.querySelectorAll('.bs-line b').forEach((b) => { b.classList.toggle('here', Number(b.getAttribute('data-at')) === n); }); };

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
    // A ten is played on a bigger drum than a one.
    const size = () => { const c = todo.find((x) => !x.done); box.classList.toggle('big', !!(c && c.ten)); };
    const ready = () => { size(); box.classList.toggle('wait', todo.some((c) => !c.done)); };
    // What sounds before the child joins in: all beats that are already there. A beat that will be silenced sounds first.
    function start() {
      pad.busy = false;
      cells.forEach((c) => { c.done = false; c.el.classList.remove('done', 'off', 'counted'); if (c.does && (c.n || c.no)) c.el.textContent = ''; if (c.ten) { c.said = false; c.el.textContent = '10'; } });
      pad.tens = 0;
      box.classList.remove('wait', 'full');
      box.querySelectorAll('.bs-n').forEach((n) => n.remove());
      if (spec.line) stand(spec.from);
      // A picture waits for the child. The other questions first sound what is already there.
      run(spec.picture && spec.kind !== 'pattern' ? [] : heard.filter((c) => c.does !== 'play'), (c) => hit(c), ready);
    }
    // Small drums after big ones go on from the tens: 21, 22. After a mistake every tap shows its number.
    function numbered(c) {
      if (c.ten || c.label || c.does !== 'play' || /^(shape|length|clock|chart|pattern)$/.test(spec.kind)) return 0;
      const nth = todo.filter((x) => x.done).length;
      const tens = cells.filter((x) => x.ten).length * 10;
      if (spec.count === 'all' && tens) return tens + cells.filter((x) => !x.ten && x.done).length;
      return !pad.misses ? 0 : spec.count === 'all' ? cells.indexOf(c) + 1 : nth;
    }
    function mark(c) {
      c.done = true;
      c.el.classList.add(c.does === 'mute' ? 'off' : 'done');
      if (c.n) c.el.textContent = String(c.n);
      else if (numbered(c)) { c.no = true; c.el.textContent = String(numbered(c)); }
      if (c.go !== undefined) stand(c.go);
      hit(c, c.does === 'mute');
    }
    // The drum: the next beat that is missing. Beats are silenced from the end, like taking away.
    // A marked beat can also be touched itself.
    function tap(touched) {
      if (!alive()) return;
      const left = todo.filter((c) => !c.done);
      if (!left.length) { if (!pad.busy) again(); return; }
      if (!box.classList.contains('wait')) { clearTimeout(pad.timer); ready(); }
      const c = left.includes(touched) && touched.does !== 'play' ? touched : left[0].does === 'mute' ? left[left.length - 1] : left[0];
      mark(c);
      size();
      if (left.length === 1) { box.classList.remove('wait'); box.classList.add('full'); if (phrase.length > todo.length) pad.timer = setTimeout(() => { if (alive()) again(); }, 700); }
    }
    // The whole phrase once more; what was silenced stays silent.
    function again() { pad.busy = true; run(phrase, (c) => { if (!(c.does === 'mute' && c.done) && (!c.does || c.done)) hit(c); }, () => { pad.busy = false; ready(); }); }
    // The way to the answer, counted out loud on the beats.
    function show() {
      open(true);
      box.querySelector('.bs-not')?.remove();
      if (spec.line) stand(spec.value);
      todo.forEach((c) => { if (c.n) c.el.textContent = String(c.n); if (!c.done) { c.done = true; c.el.classList.add(c.does === 'mute' ? 'off' : 'done'); } });
      box.classList.remove('wait');
      if (spec.count === 'sign') { choose(spec.value); return; }
      const counted = spec.count === 'tapped' ? todo : spec.count === 'left' ? cells.filter((c) => c.does !== 'mute') : spec.count === 'hole' ? todo : cells;
      let n = 0;
      run(counted, (c) => {
        n += c.ten && spec.count !== 'tapped' ? 10 : 1;
        if (spec.count === 'hole') { if (c === counted[counted.length - 1]) c.el.textContent = String(spec.value); } else if (!['shape', 'length', 'clock', 'pattern', 'chart'].includes(spec.kind)) c.el.textContent = String(n);
        c.el.classList.add('counted');
        hit(c, c.does === 'mute');
      });
    }
    // A pattern is answered with a picture: the button types its number on the keypad.
    function choose(code) { box.querySelectorAll('.bs-pick button').forEach((b) => { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-code')) === code)); }); }
    box.querySelectorAll('.bs-pick button').forEach((b) => {
      b.onclick = () => {
        const code = Number(b.getAttribute('data-code')), out = home.querySelector('#out');
        for (let k = 0; k < 6 && out?.textContent; k++) home.querySelector('#del').click();
        home.querySelector(`.key[data-n="${code}"]`)?.click();
        choose(code);
        if (out) out.textContent = spec.choices.find((c) => c.code === code).name;
      };
    });
    // The answer of a pattern is a sign: it takes the place of the "?", and of its keypad number in the line below.
    const sign = spec.count === 'sign' ? spec.choices.find((c) => c.code === spec.value).name : '';
    function solved() {
      if (!sign) return;
      cells.forEach((c) => { if (c.label === '?') { c.el.innerHTML = PICTURES.sign(sign); c.el.classList.add('done'); } });
      setTimeout(tell, 0);
    }
    function tell() {
      const told = [...home.querySelectorAll('#hint b')].pop(), out = home.querySelector('#out');
      if (told) told.textContent = sign;
      if (out) out.textContent = sign;
    }
    pad.choose = choose;
    pad.solved = solved;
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
      const pool = itemsForGrade('א').filter((it) => it.skill === item.skill && !round.some((q) => q.id === it.id));
      const other = PLANS.twin(item, pool);
      if (!other) return;
      const alone = { ...other };
      twins.add(alone);
      round[spot] = alone;
    };

    box.querySelector('.bs-drum').onclick = () => tap();
    box.querySelector('.bs-strip').onclick = (e) => { const c = todo.find((x) => x.el === e.target && !x.done); if (c) tap(c); };
    box.querySelector('.bs-again').onclick = start;
    const read = box.querySelector('.bs-read');
    read.hidden = quiet() || typeof speakHebrew !== 'function';
    read.onclick = () => speakHebrew(`${spoken(item.prompt)}?${pad.shut() ? '' : ` ${spec.say}`}`);
    const tip = card.querySelector('.tip');
    // A hint that holds the answer waits until the exercise is solved.
    if (tip) { const text = tip.onclick; tip.onclick = (e) => { if (pad.shut()) open(); else if (tipFor(item)) { const line = home.querySelector('#hint'); line.className = 'hint'; line.hidden = false; line.textContent = tipFor(item); } else text.call(tip, e); }; }
    if (at < OPEN_AT_START && !twins.has(item)) open();
    return pad;
  }

  // The first help after a mistake is the beats. False: there are none here, so the text hint comes.
  function help() {
    if (!now) return false;
    now.box.querySelector('.bs-say').innerHTML = `<b class="bs-not">עוֹד לֹא.</b> ${now.spec.say}`;
    now.choose(null);
    now.open();
    now.later();
    return true;
  }
  // Called once for every answer. The card waits for «הבא», so there is time to look at the beats.
  function answered(right) {
    const pad = now;
    if (!pad) return;
    if (!right) {
      pad.misses++;
      if (pad.misses > 1) pad.show();
    } else {
      clearTimeout(pad.timer);
      pad.box.classList.remove('wait');
    }
    if (!right && pad.misses < 2) return;
    pad.box.querySelector('.bs-not')?.remove();
    pad.solved();
    // The question itself shows a solved sum; a story or a counting question gets its sum here.
    const eq = pad.spec.equation;
    if (!right || !eq || eq.replace(/\s/g, '') === String(pad.item.prompt).replace(/[?☐]/, pad.item.answer).replace(/\s/g, '')) return;
    pad.box.classList.remove('shut');
    pad.box.querySelector('.bs-say').innerHTML = `<b class="bs-eq" dir="ltr">${eq}</b>`;
  }

  // The second press on «רמז». A bank hint that gives the answer away waits until it is solved.
  const tipFor = (item) => (PLANS.plan(item) && PLANS.tells(item) ? 'תופפו, וספרו בקול כל נקישה.' : null);

  // What the song at the end shows for a question: its number, or its sign.
  const said = (item) => { const p = PLANS.plan(item); return p && p.choices ? p.choices.find((c) => c.code === p.value).name : item.answer; };

  return { OPEN_AT_START, mount, help, answered, spoken, tip: tipFor, said };
});
