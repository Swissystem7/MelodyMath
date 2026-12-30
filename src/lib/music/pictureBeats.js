// MelodyMath — PictureBeats: the sound of the exercises that had only a
// picture. An audit on 28.12.2026 found about 190 bank items (rulers, clocks,
// pictograms, bar and pie charts, the 4/4 bar, column arithmetic, step grids)
// where turning the sound off changed nothing. Here the picture itself is
// heard, and every count, length or pitch equals a number in the picture:
//   ruler — one beat for each cube or centimetre, from the start of the thing;
//   clock — one strike for each hour, then one tick for each five minutes;
//   pictogram — every row in its own voice, a symbol is a group of `key` beats;
//   bar chart — every bar in its own voice; bars of hertz sound at that pitch;
//   pie — the whole pie is one bar, each slice keeps its share of the beats;
//   4/4 bar — eight eighths: a full one is a drum, an empty one a soft tick.
// Column arithmetic and a few word forms are the same exercise as items another
// module already plays, so they are handed to that module (`borrow`).
// A few questions that fit no family have a sound of their own (lastSounds.js).
// The question is never answered here: all rows and bars play, and the child
// counts, compares or adds.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_PICTURE_BEATS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const BEAT = 0.34, GAP = 0.75, MAX_EVENTS = 80;
  const VOICES = [['drumHigh', 330], ['woodBar', 392], ['pluck', 294], ['metalBell', 494], ['reed', 349]];
  const FILES = { MM_JUMP_LINE: './jumpLine.js', MM_BIG_NUMBERS: './bigNumbers.js', MM_AREA_WORLDS: './areaWorlds.js', MM_TIMES_TABLE: './timesTable.js', MM_FRACTION_TIME: './fractionTime.js', MM_MEASURE_WORLDS: './measureWorlds.js', MM_DATA_WORLDS: './dataWorlds.js', MM_LAST_SOUNDS: './lastSounds.js' };
  function world(name) {
    if (root && root[name]) return root[name];
    if (typeof module === 'object' && module.exports) { try { return require(FILES[name]); } catch (e) { return null; } }
    return null;
  }

  // ------------------------------------------------ the same exercise, elsewhere
  function sameAs(item) {
    const p = String(item.prompt || '').trim();
    let m;
    if (item.widget === 'vertical' && (m = /^חשבו במאונך: ([\d,]+) ([+−×]) ([\d,]+)/.exec(p))) {
      const sum = m[1] + ' ' + m[2] + ' ' + m[3] + ' = ?';
      if (item.grade === 'ב') return ['MM_JUMP_LINE', sum, m[2] === '+' ? 'tenThenMore' : 'tensBarsBack'];
      return ['MM_BIG_NUMBERS', sum, m[2] === '×' ? 'thousandAccents' : item.music];
    }
    if (item.grid && /כמה משבצות/.test(p)) return ['MM_AREA_WORLDS', 'מלבן בנוי מ־' + item.grid.rows + ' שורות של ' + item.grid.steps + ' משבצות. כמה משבצות יש בו?', 'areaScore'];
    if ((m = /^ברשת (\d+) משבצות ו־(\d+) שורות\. כמה צעדים בכל שורה\?$/.exec(p))) return ['MM_AREA_WORLDS', 'שטח מלבן הוא ' + m[1] + ' סמ״ר ואורכו ' + m[2] + ' ס״מ. כמה ס״מ רוחבו?', 'areaScore'];
    if ((m = /^(\d) × ☐ = (\d+)$/.exec(p))) return ['MM_TIMES_TABLE', '☐ × ' + m[1] + ' = ' + m[2], item.music];
    if ((m = /^נפח תיבה הוא (\d+) סמ״ק\. אורכה (\d+) ס״מ ורוחבה (\d+) ס״מ\. מה גובהה בס״מ\?$/.exec(p))) return ['MM_MEASURE_WORLDS', 'נפח תיבה ' + m[1] + ' סמ״ק, אורכה ' + m[2] + ' ס״מ ורוחבה ' + m[3] + ' ס״מ. מה גובהה בס״מ?', item.music];
    if ((m = /^כמה מ״ל חסרים ל־(\d+) מ״ל כדי להגיע לליטר אחד\?$/.exec(p))) return ['MM_BIG_NUMBERS', 'השלימו: ' + m[1] + ' + ☐ = 1,000', 'thousandAccents'];
    if ((m = /^בבקבוק (\d) ליטר ו־(\d+) מ״ל\. כמה מ״ל בסך הכול\?$/.exec(p))) return ['MM_BIG_NUMBERS', m[1] + ',000 + ' + m[2] + ' = ?', 'thousandAccents'];
    if ((m = /^קיר בצורת מקבילית: אורך הצלע (\d+) מטרים והגובה אליה (\d+) מטרים\. מה השטח במ״ר\?/.exec(p))) return ['MM_BIG_NUMBERS', m[1] + ' × ' + m[2] + ' = ?', 'tableRowGroups'];
    if (/^שני שירים, כל אחד 2:30\. כמה דקות בסך הכול\?$/.test(p)) return ['MM_FRACTION_TIME', 'שיר אחד נמשך 2 ו־1/2 דקות ושיר שני 2 ו־1/2 דקות. מה האורך הכולל? (שלם ושבר)', 'splitNotes'];
    return null;
  }
  function borrow(item) {
    const s = sameAs(item);
    const w = s && world(s[0]);
    if (!w || typeof w.specForItem !== 'function') return null;
    let spec = null;
    try { spec = w.specForItem(Object.assign({}, item, { prompt: s[1], music: s[2] })); } catch (e) { return null; }
    return spec ? { kind: 'borrow', via: s[0], spec: spec, prompt: s[1] } : null;
  }

  // ------------------------------------------------ the picture, heard
  // A group is [how many sounds, what each one is worth].
  function count(ev, t, n, voice, worth, group, step) {
    for (let i = 0; i < n; i++) { ev.push({ at: t, voice: voice[0], hz: voice[1], dur: Math.min(0.3, step * 0.8), gain: 0.2, worth: worth, group: group }); t += step; }
    return t;
  }
  function row(ev, t, value, key, voice, group) {
    if (key > 1 && key <= 5) { // a symbol is a group of beats
      for (let i = 0; i < value / key; i++) t = count(ev, t, key, voice, 1, group, 0.2) + 0.25;
      return t;
    }
    return count(ev, t, value / key, voice, key, group, BEAT);
  }
  function unitOf(values) {
    if (Math.max.apply(null, values) <= 12) return 1;
    return [10, 5].find(function (u) { return values.every(function (v) { return v % u === 0; }); }) || null;
  }
  const PITCH = /^(דו|רה|מי|פה|סול|לה|סי)$/;

  function picture(item) {
    const c = item.chart, ev = [];
    let t = 0;
    if (item.widget === 'ruler' && item.ruler && item.ruler.length > 0) {
      count(ev, 0, item.ruler.length, VOICES[0], 1, 0, BEAT);
      return { kind: 'ruler', note: item.ruler.unit === 'cm' ? 'פַּעֲמָה אחת לכל סנטימטר, מההתחלה של החפץ ועד הסוף שלו. ספרו.' : 'פַּעֲמָה אחת לכל קובייה, מההתחלה של החפץ ועד הסוף שלו. ספרו.', events: ev };
    }
    if (item.widget === 'clock' && item.clock && item.clock.hour > 0) {
      t = count(ev, 0, item.clock.hour, VOICES[3], 1, 'hour', 0.7);
      const min = item.clock.minute || 0;
      if (min % 5) return null;
      count(ev, t + 0.4, min / 5, ['woodClick', 330], 5, 'minute', BEAT);
      return { kind: 'clock', note: min ? 'צלצול אחד לכל שעה, ואחר כך נקישה אחת לכל חמש דקות.' : 'השעון מצלצל פעם אחת לכל שעה. ספרו את הצלצולים.', events: ev };
    }
    if (item.widget === 'pictogram' && c && c.rows) {
      if (c.key > 1 && c.rows.some(function (r) { return r.count % c.key; })) return null; // a row the key does not divide would be heard as the next whole symbol — a wrong count
      c.rows.forEach(function (r, i) { t = row(ev, t, r.count, c.key, VOICES[i % VOICES.length], i) + GAP; });
      const how = c.key === 1 ? 'כל סמל הוא פַּעֲמָה אחת.' : c.key <= 5 ? 'כל סמל הוא קבוצה של ' + c.key + ' פְעָמוֹת.' : 'כל סמל הוא צליל אחד, ששווה ' + c.key + '.';
      return { kind: 'pictogram', note: 'כל שורה מתנגנת בכלי אחר, מלמעלה למטה. ' + how, events: ev };
    }
    if (item.widget === 'barchart' && c && c.bars) {
      const vals = c.bars.map(function (b) { return b.value; });
      if (c.bars.every(function (b) { return PITCH.test(b.label); })) {
        vals.forEach(function (hz, i) { ev.push({ at: i * 1.3, voice: 'organ', hz: hz, dur: 1.1, gain: 0.18, worth: hz, group: i, hold: true }); });
        return { kind: 'pitch', note: 'כל עמודה מתנגנת בגובה שלה בהרץ. עמודה גבוהה יותר היא צליל גבוה יותר.', events: ev };
      }
      const u = unitOf(vals);
      if (!u) return null;
      vals.forEach(function (v, i) { t = count(ev, t, v / u, VOICES[i % VOICES.length], u, i, 0.26) + GAP; });
      return { kind: 'bars', unit: u, note: 'כל עמודה מתנגנת בכלי אחר, לפי הסדר. ' + (u === 1 ? 'פַּעֲמָה אחת לכל אחד.' : 'כל פַּעֲמָה שווה ' + u + '.'), events: ev };
    }
    if (item.widget === 'pie' && c && c.slices) {
      c.slices.forEach(function (s, i) { t = count(ev, t, s.parts, VOICES[i % VOICES.length], 1, i, BEAT); });
      if (ev.length !== c.parts) return null;
      return { kind: 'pie', note: 'כל העוגה היא תיבה אחת של ' + c.parts + ' פְעָמוֹת. כל פלח מנגן את החלק שלו בכלי אחר.', events: ev };
    }
    if (item.widget === 'bar44' && item.bar && item.bar.filled >= 0) {
      for (let i = 0; i < 8; i++) {
        const on = i < item.bar.filled;
        ev.push({ at: i * BEAT, voice: on ? 'drumHigh' : 'woodClick', hz: on ? 330 : 660, dur: 0.24, gain: on ? 0.24 : 0.06, worth: on ? 1 : 0, group: on ? 'full' : 'empty' });
      }
      return { kind: 'bar44', note: 'כל תא בתיבה הוא שמינית: שמינית מלאה היא מכת תוף, ושמינית ריקה היא נקישה חלשה.', events: ev };
    }
    return null;
  }
  // «שתי תיבות: 6×2×2 ו־5×3×2»: each layer is heard as its tens and ones
  function twoBoxes(item) {
    const m = /^שתי תיבות: (\d+)×(\d+)×(\d+) ו־(\d+)×(\d+)×(\d+) ס״מ\./.exec(String(item.prompt || ''));
    if (!m) return null;
    const ev = [];
    let t = 0;
    [[+m[1] * +m[2], +m[3]], [+m[4] * +m[5], +m[6]]].forEach(function (b, g) {
      for (let l = 0; l < b[1]; l++) {
        t = count(ev, t, Math.floor(b[0] / 10), ['drumLow', 120], 10, g, 0.45);
        t = count(ev, t, b[0] % 10, VOICES[g], 1, g, 0.24) + 0.4;
      }
      t += GAP;
    });
    return { kind: 'twoBoxes', note: 'תיבה אחרי תיבה, שכבה אחרי שכבה. מכה עמוקה היא 10 קוביות, ומכה גבוהה היא קובייה אחת.', events: ev };
  }

  // A chart or a column that another module already answers in sound. index.html
  // drew the picture first and never reached that sound, so mount() plays it.
  function owned(item) {
    if (!item || item.noMusic || !/^(barchart|pictogram|pie|vertical)$/.test(item.widget || '')) return null;
    let found = null;
    ['MM_DATA_WORLDS', 'MM_BIG_NUMBERS'].forEach(function (name) {
      const w = world(name), spec = !found && w && w.specForItem ? w.specForItem(item) : null;
      if (spec) found = { kind: 'borrow', via: name, spec: spec, prompt: item.prompt };
    });
    return found;
  }
  function specForItem(item) {
    if (!item || typeof item !== 'object' || item.noMusic || owned(item)) return null;
    const last = world('MM_LAST_SOUNDS');
    const s = (last && last.soundFor(item)) || borrow(item) || picture(item) || twoBoxes(item);
    if (!s) return null;
    if (s.events && (!s.events.length || s.events.length > MAX_EVENTS)) return null;
    return s;
  }

  function play(spec, env) {
    if (!spec) return null;
    if (spec.kind === 'borrow') { const w = world(spec.via); return w && w.play ? w.play(spec.spec, env) : null; }
    const e = env || {}, pv = e.playVoice || (root && root.playVoice);
    const ac = e.audioContext || (root && typeof root.getSharedAudioContext === 'function' ? root.getSharedAudioContext() : null);
    if (typeof pv !== 'function' || !ac) return { notes: spec.events.length, silent: true };
    if (ac.state === 'suspended' && ac.resume) { try { ac.resume(); } catch (err) { /* autoplay */ } }
    const t0 = ac.currentTime + 0.05;
    spec.events.forEach(function (n) { pv(ac, n.voice, n.hz, t0 + n.at, null, { dur: n.dur, gain: n.gain, hold: n.hold }); });
    return { notes: spec.events.length };
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function html(spec) {
    if (!spec) return '';
    if (spec.kind === 'borrow') { const w = world(spec.via); return w && w.html ? w.html(spec.spec) : ''; }
    return '<div class="picture-beats"><p class="band-note">' + esc(spec.note) + '</p><button type="button" class="snd-play">▶ שמעו</button></div>';
  }
  // Below the picture, in its own box: the picture keeps its own clicks.
  function mount(host, item) {
    const spec = owned(item) || specForItem(item), markup = html(spec);
    if (!host || !markup || typeof document === 'undefined') return false;
    const box = document.createElement('div');
    box.className = 'picture-beats-box';
    box.insertAdjacentHTML('beforeend', markup);
    box.addEventListener('click', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('.snd-play')) play(spec); });
    host.appendChild(box);
    host.classList.remove('hidden');
    return true;
  }
  return { specForItem: specForItem, owned: owned, play: play, html: html, mount: mount };
});
