// MelodyMath — PictureSteps: grade א׳ questions that need a picture, as beats a
// child taps. They used to be only in the practice page (number line, length,
// clock, charts, patterns); with these plans the song home can ask them too.
//
//   jump    — one tap is one jump along the number line, and the pitch goes with it
//   length  — one tap for one cube, or for one gap on the ruler
//   clock   — a tap for each hour, up to the short hand
//   chart   — the row or column that was asked about is tapped, one tap for one mark
//   pattern — the repeating part starts a new line, so what comes next stands under it
//
// Pure: read(item) → spec for beatSteps.js, which checks its value against the
// answer. draw(spec) → the picture; every beat in it carries data-i. The picture
// belongs to the question, so it also shows when the beats are closed.
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_PICTURE_PLAN = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  'use strict';
  const SCALE = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698];
  const range = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const taps = (n, make) => range(n).map((i) => ({ g: 'c', does: 'play', ...(make ? make(i) : {}) }));

  // ---------- the number line ----------
  function jump(from, steps, dir, by) {
    const end = from + dir * steps * by, low = Math.min(from, end), lo = by === 10 && Math.max(from, end) <= 100 ? 0 : steps > 9 ? low : Math.max(0, low - by);
    return {
      kind: 'jump', by, from, dir, line: range(11).map((i) => lo + i * by),
      rows: [{ cells: taps(steps, (i) => ({ g: 'step', hz: SCALE[dir > 0 ? i : steps - 1 - i], hits: by, go: from + dir * by * (i + 1) })) }],
      say: by === 1 ? 'כָּל תֹּף הוּא קְפִיצָה אַחַת. לְאָן הִגַּעְתֶּם?' : `כָּל תֹּף הוּא קְפִיצָה שֶׁל ${by}. לְאָן הִגַּעְתֶּם?`,
      count: 'land', value: end, equation: `${from}${by === 2 || by === 5 ? ` + ${by}`.repeat(steps) : ` ${dir > 0 ? '+' : '−'} ${steps * by}`} = ${end}`,
    };
  }
  function readJump(p) {
    let m = /^(\d+) קפיצות של (\d+) מ־(\d+)/.exec(p);
    if (m) return jump(+m[3], +m[1], 1, +m[2]);
    m = /^עמדו על (\d+)\. קפצו (\d+) (קדימה|אחורה)/.exec(p) || /מ־(\d+) (?:קופצים|יורדים)\D*?(\d+) (?:צלילים|צעדים)/.exec(p) || /^מתחילים ב־(\d+) ושומעים (\d+)/.exec(p);
    if (!m) return null;
    const n = +m[2], by = n % 10 === 0 && n > 10 && +m[1] >= 30 ? 10 : 1; // ten steps are ten jumps; twenty are two jumps of ten
    return jump(+m[1], n / by, /אחורה|יורדים|שמאלה/.test(p) ? -1 : 1, by);
  }

  // ---------- length ----------
  const THINGS = [[/עיפרון/, 'pencil'], [/ספר/, 'book'], [/שולחן/, 'table'], [/מחק/, 'eraser'], [/קלמר/, 'case'], [/מחברת/, 'book']];
  function readLength(item) {
    const r = item.ruler, cm = r.unit === 'cm', n = r.length;
    return {
      kind: 'length', cm, start: r.start || 0, thing: (THINGS.find(([re]) => re.test(item.prompt)) || [])[1] || 'pencil', rows: [{ cells: taps(n) }],
      say: cm ? 'תֹּף אֶחָד לְכָל רֶוַח. כַּמָּה רְוָחִים?' : 'תֹּף אֶחָד לְכָל קֻבִּיָּה. כַּמָּה?', count: 'tapped', value: n, equation: '',
    };
  }

  // ---------- the clock: whole hours ----------
  function readClock(item) {
    if (item.clock.minute) return null;
    const h = item.clock.hour;
    return { kind: 'clock', hour: h, rows: [{ cells: taps(h, (i) => ({ hz: 330 + i * 18 })) }], say: 'תּוֹפְפוּ מִ־1 עַד הַמַּחוֹג הַקָּצָר. מָה הַשָּׁעָה?', count: 'tapped', value: h, equation: '' };
  }

  // ---------- charts ----------
  const ICON = { תפוחים: '🍎', בננות: '🍌', כדורגל: '⚽', ריקוד: '💃', כלבים: '🐶', חתולים: '🐱', כחול: '🟦', אדום: '🟥', ירוק: '🟩', תוף: '🥁', חליל: '🪈', פסנתר: '🎹' };
  // A child says "how many like blue?" in many shapes: the row's name, with a little word stuck to it.
  function rowsAsked(p, names) {
    const ask = p.split(/אחד\. |אחת\. /).pop();
    return names.map((n, i) => (ask.includes(n) || ask.includes(n.replace(/ה$/, '')) ? i : -1)).filter((i) => i >= 0);
  }
  function readChart(item) {
    const c = item.chart, cols = !!c.bars, p = item.prompt;
    if (!cols && c.key !== 1) return null;
    const data = cols ? c.bars.map((b) => ({ label: b.label, n: b.value })) : c.rows.map((r) => ({ label: r.label, n: r.count }));
    if (data.some((d) => d.n > 10)) return null;
    const asked = rowsAsked(p, data.map((d) => d.label)), all = data.map((d) => d.n), place = cols ? 'עַמּוּדָה' : 'שׁוּרָה';
    let pick, say, value, equation = '';
    if (/הכי (הרבה|מעט)/.test(p)) {
      const most = /הרבה/.test(p);
      value = most ? Math.max(...all) : Math.min(...all);
      pick = (r) => data[r].n === value;
      say = `תּוֹפְפוּ עַל הָ${place} הֲכִי ${cols ? (most ? 'גְּבוֹהָה' : 'נְמוּכָה') : (most ? 'אֲרֻכָּה' : 'קְצָרָה')}. כַּמָּה?`;
    } else if (/יותר|פחות/.test(p) && asked.length === 2) {
      const [big, small] = asked.slice().sort((x, y) => data[y].n - data[x].n);
      value = data[big].n - data[small].n;
      pick = (r, i) => r === big && i >= data[small].n;
      say = 'תּוֹפְפוּ אֶת מִי שֶׁלְּבַד. כַּמָּה הֵם?';
      equation = `${data[big].n} − ${data[small].n} = ${value}`;
    } else if (/בסך הכול|יחד/.test(p)) {
      const both = asked.length > 1 ? asked : data.map((_, i) => i);
      value = both.reduce((s, r) => s + data[r].n, 0);
      pick = (r) => both.includes(r);
      say = 'תּוֹפְפוּ עַל כֻּלָּם. כַּמָּה בְּיַחַד?';
      equation = `${both.map((r) => data[r].n).join(' + ')} = ${value}`;
    } else if (asked.length === 1) {
      value = data[asked[0]].n;
      pick = (r) => r === asked[0];
      say = `תּוֹפְפוּ רַק עַל הָ${place} שֶׁל ${ICON[data[asked[0]].label] || data[asked[0]].label}. כַּמָּה?`;
    } else return null;
    return {
      kind: 'chart', cols, mark: c.icon || '',
      rows: data.map((d, r) => ({ label: d.label, icon: ICON[d.label] || '', cells: range(d.n).map((i) => ({ g: 'abc'[r % 3], ...(pick(r, i) ? { does: 'pick' } : {}) })) })),
      say, count: 'tapped', value, equation,
    };
  }

  // ---------- patterns ----------
  // How each sign sounds: voice, hz, length.
  const SOUND = { '🥁': ['drumLow', 120], '🔔': ['metalBell', 880], '🎺': ['horn', 392], גבוה: ['woodBar', 659], בינוני: ['woodBar', 392], נמוך: ['woodBar', 196], קצר: ['woodBar', 440, 0.12], ארוך: ['bowed', 440, 0.5], דו: ['keys', 262], רה: ['keys', 294], מי: ['keys', 330] };
  const HEIGHT = { גבוה: 7, בינוני: 15, נמוך: 23, מי: 9, רה: 15, דו: 21 };
  function sign(name) {
    if (HEIGHT[name]) return `<svg class="bs-tone" viewBox="0 0 30 30" aria-hidden="true"><path d="M2 7h26M2 15h26M2 23h26"/><circle cx="15" cy="${HEIGHT[name]}" r="6"/></svg>`;
    if (name === 'קצר' || name === 'ארוך') return `<svg class="bs-tone" viewBox="0 0 30 30" aria-hidden="true"><rect x="${name === 'קצר' ? 11 : 1}" y="10" width="${name === 'קצר' ? 8 : 28}" height="10" rx="5"/></svg>`;
    return esc(name);
  }
  function readPattern(p) {
    const codes = [...p.matchAll(/(\d)=([^,)]+)/g)].map((m) => ({ code: +m[1], name: m[2].trim() }));
    const body = /^בדגם (.+?) — כמה/.exec(p) || /: (.+?) — /.exec(p);
    if (!body || (codes.length < 2 && !/^בדגם/.test(p))) return null;
    const seq = body[1].split(/[, ]+/).filter(Boolean);
    let unit = 1;
    while (unit < seq.length && !seq.every((s, i) => i < unit || s === seq[i - unit])) unit++;
    const cell = (s, does) => ({ g: 'c', sign: s, voice: SOUND[s], hz: SOUND[s] ? 0 : 262 + 90 * seq.indexOf(s), ...(does ? { does } : {}) });
    const lines = range(Math.ceil((seq.length + 1) / unit)).map((r) => ({ cells: seq.slice(r * unit, (r + 1) * unit) }));
    if (!codes.length) {
      return { kind: 'pattern', rows: lines.filter((l) => l.cells.length).map((l, r) => ({ cells: l.cells.map((s) => cell(s, r === 0 ? 'pick' : null)) })), say: 'תּוֹפְפוּ עַד שֶׁמַּתְחִיל שׁוּב מֵהַתְחָלָה. כַּמָּה?', count: 'tapped', value: unit, equation: '' };
    }
    const letters = (/\b(A+B+C*)\b/.exec(p) || [])[1];
    if (letters) unit = letters.length;
    const next = seq[seq.length % unit], answer = codes.find((c) => c.name === next);
    if (!answer || !seq.every((s, i) => s === seq[i % unit])) return null;
    const all = [...seq, null], rows = range(Math.ceil(all.length / unit)).map((r) => all.slice(r * unit, (r + 1) * unit));
    return {
      kind: 'pattern', choices: codes,
      rows: rows.map((line, r) => ({ cells: line.map((s) => (s ? cell(s, r === rows.length - 1 ? 'pick' : null) : { ...cell(next, 'play'), sign: '', label: '?' })) })),
      say: 'כָּל שׁוּרָה מַתְחִילָה אוֹתוֹ דָּבָר. מָה חָסֵר?', count: 'sign', value: answer.code, equation: '',
    };
  }

  function read(item) {
    const p = String(item.prompt).replace(/[−–]/g, '-').trim();
    let spec = null;
    if (item.widget === 'ruler') spec = readLength(item);
    else if (item.widget === 'clock') spec = readClock(item);
    else if (item.chart) spec = readChart(item);
    else if (/דגם|סדרה/.test(p)) spec = readPattern(String(item.prompt));
    else spec = readJump(p);
    return spec && { ...spec, picture: true };
  }

  // ---------- drawing ----------
  const THING = {
    pencil: (w) => `<path d="M0 6h${w - 14}l14 9-14 9H0z" fill="#f2a93b"/><path d="M${w - 14} 6l14 9-14 9z" fill="#f7e3cc"/><path d="M${w - 5} 12l5 3-5 3z" fill="#3a1430"/><path d="M0 6h9v18H0z" fill="#e58a6a"/>`,
    book: (w) => `<rect y="2" width="${w}" height="26" rx="3" fill="#1579a8"/><rect x="5" y="7" width="${w - 10}" height="3" fill="#fff"/><rect width="7" y="2" height="26" fill="#0c4f70"/>`,
    table: (w) => `<path d="M0 4h${w}v7H0zM8 11h7v17H8zM${w - 15} 11h7v17h-7z" fill="#a3622f"/>`,
    eraser: (w) => `<rect y="7" width="${w}" height="19" rx="5" fill="#e58a9a"/><rect y="7" width="${w * 0.45}" height="19" rx="5" fill="#3d56b0"/>`,
    case: (w) => `<rect y="3" width="${w}" height="25" rx="9" fill="#7a3f9b"/><path d="M8 11h${w - 16}" stroke="#f6cf4a" stroke-width="3"/>`,
  };
  function drawLength(s) {
    const n = s.rows[0].cells.length, span = s.cm ? s.start + n + 2 : n, u = Math.min(30, 286 / span), x0 = 8 + s.start * u, W = span * u + 16;
    const cells = range(n).map((i) => `<rect class="bs-c" data-i="${i}" x="${(x0 + i * u + (s.cm ? 2 : 1)).toFixed(1)}" y="36" width="${(u - (s.cm ? 4 : 2)).toFixed(1)}" height="${s.cm ? 14 : 24}" rx="3"/>`).join('');
    const marks = s.cm ? range(span + 1).map((m) => `<path class="tick" d="M${(8 + m * u).toFixed(1)} 34v20"/><text x="${(8 + m * u).toFixed(1)}" y="70">${m}</text>`).join('') : '';
    return `<svg class="bs-pic bs-ruler" style="width:${W.toFixed(0)}px" viewBox="0 0 ${W.toFixed(1)} ${s.cm ? 74 : 62}" aria-hidden="true"><g transform="translate(${x0.toFixed(1)} 2)">${THING[s.thing](n * u)}</g>${marks}${cells}</svg>`;
  }
  function drawClock(s) {
    const at = (h, r) => { const a = (h * Math.PI) / 6; return [(75 + r * Math.sin(a)).toFixed(1), (75 - r * Math.cos(a)).toFixed(1)]; };
    const num = range(12).map((i) => i + 1).map((h) => { const [x, y] = at(h, 57); return `<g class="${h <= s.hour ? 'bs-c' : 'far'}" ${h <= s.hour ? `data-i="${h - 1}"` : ''}><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${+y + 6}">${h}</text></g>`; }).join('');
    const [hx, hy] = at(s.hour, 30), [mx, my] = at(12, 40);
    return `<svg class="bs-pic bs-face" viewBox="0 0 150 150" aria-hidden="true"><circle class="face" cx="75" cy="75" r="73"/>${num}<path class="long" d="M75 75L${mx} ${my}"/><path class="short" d="M75 75L${hx} ${hy}"/><circle class="mid" cx="75" cy="75" r="5"/></svg>`;
  }
  function draw(s) {
    let i = 0;
    // An apple stands for a fruit, so the row of bananas is drawn with bananas. A star stands for a child in every row.
    const own = s.kind === 'chart' && s.rows.some((r) => r.icon === s.mark);
    const cell = (c, inside) => `<i class="bs-c g-${c.g}${c.does ? ` ${c.does}` : ''}" data-i="${i++}">${inside}</i>`;
    if (s.kind === 'length') return drawLength(s);
    if (s.kind === 'clock') return drawClock(s);
    if (s.kind === 'jump') {
      return `<span class="bs-hops">${s.rows[0].cells.map((c) => cell(c, s.by === 1 ? '' : s.by).replace('<i ', `<i style="grid-column:${s.line.indexOf(c.go) + 1}" `)).join('')}</span><span class="bs-line">${s.line.map((n) => `<b data-at="${n}"${n === s.from ? ' class="here"' : ''}>${n}</b>`).join('')}</span>`;
    }
    if (s.kind === 'chart') {
      return `<span class="bs-table${s.cols ? ' cols' : ''}">${s.rows.map((r) => `<span class="bs-one${r.cells.some((c) => c.does) ? ' ask' : ''}"><b class="bs-who">${s.cols ? r.icon : ''}<small>${esc(r.label)}</small></b><span class="bs-marks">${r.cells.map((c) => cell(c, s.cols ? '' : own ? r.icon : s.mark)).join('')}</span></span>`).join('')}</span>`;
    }
    const body = `<span class="bs-units">${s.rows.map((r) => `<span class="bs-unit">${r.cells.map((c) => cell(c, c.label || sign(c.sign))).join('')}</span>`).join('')}</span>`;
    return body + (s.choices ? `<span class="bs-pick">${s.choices.map((c) => `<button type="button" data-code="${c.code}" aria-label="${esc(c.name)}" aria-pressed="false">${sign(c.name)}${/[א-ת]/.test(c.name) ? `<small>${esc(c.name)}</small>` : ''}</button>`).join('')}</span>` : '');
  }

  return { read, draw, sign };
});
