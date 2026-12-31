// MelodyMath — BeatSteps: the way to an answer, as beats a first-grader taps.
//
// The song home asks a grade א׳ question in plain notation. This module turns
// the same question into beats that can be seen, heard and played, so the child
// finds the answer by tapping and counting, without reading an explanation:
//
//   together — the first number sounds in a bar of ten, the child plays the rest
//   fill     — a bar as long as the whole; the child taps until it closes
//   away     — a phrase of beats; the child taps the last ones silent
//   compare  — two rows beat against beat; the ones left alone are tapped
//   roll     — nine loose beats and one more close a ten: after 29 comes 30
//   same     — the two sides of "=" must end together
//   next     — a counting rhyme with one silent beat in it
//   skip     — quiet beats, and the accent lands on the number that is said
//   tens     — one low drum is ten
//   count    — one tap for one thing
//   shape    — a walk around the shape, one beat for each side or corner
//   questions with a picture (number line, length, clock, charts, patterns) — pictureSteps.js
//
// Pure: plan(item) → spec or null. Every spec carries `value`, worked out from
// its beats, and a plan whose value is not the item's answer is dropped, so the
// beats can never teach a wrong number. No text here names the answer.
((root, factory) => {
  const node = typeof module === 'object' && module.exports;
  const api = factory(node ? require('./pictureSteps') : root.MM_PICTURE_PLAN);
  if (node) module.exports = api;
  else root.MM_BEAT_PLAN = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (PICTURES) => {
  'use strict';

  // [voice, hz]: high drum, low drum, wood bar, clap. One sound for one meaning.
  const VOICE = { a: ['drumHigh', 392], b: ['drumLow', 165], c: ['woodBar', 523], ten: ['drumLow', 98], quiet: ['woodClick', 880], step: ['woodBar', 262] };
  // A counting rhyme climbs this scale, one step for one number.
  const SCALE = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659];
  const MAX_CELLS = 20;
  // A big drum is a ten, so it is a roll of ten quick beats: 25 sounds as 10, 10 and 5.
  const TEN = { g: 'ten', ten: true, hits: 10 };

  const range = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
  // A cell is one beat. does: undefined (already sounding), 'play' (the child adds it), 'mute' (the child silences it),
  // 'pick' (it sounds already, the child points at it). A row can have a name in front (who).
  const beats = (n, group, does) => range(n).map(() => (does ? { g: group, does } : { g: group }));
  const row = (cells, extra) => ({ cells, ...extra });

  // Groups one after the other in one strip; the child plays the last group.
  function together(parts, unit) {
    const names = ['a', 'b', 'c', 'a'];
    const cells = parts.flatMap((n, i) => beats(n, names[i], i === parts.length - 1 ? 'play' : null));
    return { kind: 'together', rows: [row(cells)], say: 'תּוֹפְפוּ אֶת הַשְּׁאָר. כַּמָּה בְּיַחַד?', count: 'all', value: cells.length * unit };
  }
  const fill = (whole, known, unit) => ({ kind: 'fill', rows: [row([...beats(known, 'a'), ...beats(whole - known, 'b', 'play')])], say: 'תּוֹפְפוּ עַד הַסּוֹף. כַּמָּה הוֹסַפְתֶּם?', count: 'tapped', value: (whole - known) * unit });
  const away = (whole, gone, unit) => ({ kind: 'away', rows: [row([...beats(whole - gone, 'a'), ...beats(gone, 'a', 'mute')])], say: 'הַשְׁתִּיקוּ אֶת הַמְּסֻמָּנִים. כַּמָּה נִשְׁאֲרוּ?', count: 'left', value: (whole - gone) * unit });
  // The part that is taken away is what is asked: tap until the rows are the same.
  const awayUntil = (whole, left) => ({ kind: 'same', rows: [row(beats(left, 'b')), row([...beats(left, 'a'), ...beats(whole - left, 'a', 'mute')])], say: 'הַשְׁתִּיקוּ עַד שֶׁשָּׁוֶה. כַּמָּה הִשְׁתַּקְתֶּם?', count: 'tapped', value: whole - left });
  const compare = (big, small, who) => ({ kind: 'compare', rows: [row([...beats(small, 'a'), ...beats(big - small, 'a', 'pick')], who && { who: who[0] }), row(beats(small, 'c'), who && { who: who[1] })], say: 'תּוֹפְפוּ אֶת מִי שֶׁלְּבַד. כַּמָּה הֵם?', count: 'tapped', value: big - small });
  const same = (parts, known) => {
    const names = ['a', 'c', 'a', 'c'], whole = parts.reduce((x, y) => x + y, 0);
    return { kind: 'same', rows: [row(parts.flatMap((n, i) => beats(n, names[i]))), row([...beats(known, 'b'), ...beats(whole - known, 'a', 'play')])], say: 'תּוֹפְפוּ עַד שֶׁשָּׁוֶה. כַּמָּה הוֹסַפְתֶּם?', count: 'tapped', value: whole - known };
  };
  // Numbers in a row, one of them silent. The child plays the silent beat and says its number.
  function rhyme(seq, hole) {
    const up = seq[1] > seq[0], step = Math.abs(seq[1] - seq[0]);
    const cells = seq.map((n, i) => ({ g: 'step', hz: SCALE[up ? i : seq.length - 1 - i], ...(i === hole ? { does: 'play', label: '?' } : { label: String(n) }) }));
    return { kind: 'next', rows: [row(cells)], say: 'סִפְרוּ בְּקוֹל וְתוֹפְפוּ. מָה חָסֵר?', count: 'hole', step, value: seq[hole] };
  }
  // Jumps of 2 and 5: every unit is a quiet beat, and the number is said on the accent.
  // The jump that was already made sounds first, and the child makes one more like it.
  // The numbers on the way (n) are small, and on the child's jump they show up as they are played.
  function skip(seq, d) {
    const k = Math.abs(d), last = seq[seq.length - 1], said = (n) => ({ g: 'b', label: String(n) });
    // The number a jump starts from is only shown: a jump of 2 sounds as 2 beats.
    const jump = (from, to, does) => row([{ ...said(from), silent: true }, ...beats(k - 1, 'quiet', does).map((c, i) => ({ ...c, n: from + Math.sign(d) * (i + 1) })), does ? { g: 'b', does, label: '?' } : said(to)]);
    return { kind: 'skip', rows: [jump(seq[seq.length - 2], last), jump(last, last + d, 'play')], say: d > 0 ? 'תּוֹפְפוּ עוֹד קְפִיצָה כָּזֹאת. לְאָן הִגַּעְתֶּם?' : 'תּוֹפְפוּ עוֹד קְפִיצָה אָחוֹרָה. לְאָן הִגַּעְתֶּם?', count: 'hole', step: 1, value: last + d };
  }
  // 29 is two tens and nine. One more tap closes the ten, and then the tens are counted.
  function roll(n) {
    const T = range(Math.floor(n / 10)).map(() => ({ ...TEN }));
    return { kind: 'roll', rows: [...(T.length ? [row(T)] : []), row([...beats(9, 'c'), ...beats(1, 'c', 'play')])], say: 'עוֹד תֹּף אֶחָד סוֹגֵר עֲשֶׂרֶת. כַּמָּה בְּיַחַד?', count: 'all', value: n + 1 };
  }
  function tens(t, ones, ask) {
    const T = (n, does) => range(n).map(() => ({ ...TEN, ...(does ? { does } : {}) }));
    if (ask === 'tens') return { kind: 'tens', rows: [row(T(t, 'play')), ...(ones ? [row(beats(ones, 'c'))] : [])], say: 'כָּל תֹּף גָּדוֹל מוֹסִיף 10. כַּמָּה גְּדוֹלִים?', count: 'tapped', value: t };
    if (ask === 'ones') return { kind: 'tens', rows: [row(T(t)), row(beats(ones, 'c', 'play'))], say: 'כָּל תֹּף גָּדוֹל מוֹסִיף 10. כַּמָּה קְטַנִּים?', count: 'tapped', value: ones };
    if (ask === 'digit') return { kind: 'tens', rows: [row(T(t, 'play'))], say: 'כָּל תֹּף גָּדוֹל מוֹסִיף 10. סִפְרוּ בַּעֲשָׂרוֹת.', count: 'all', value: t * 10 };
    return { kind: 'tens', rows: [row(T(t, 'play')), ...(ones ? [row(beats(ones, 'c', 'play'))] : [])], say: 'כָּל תֹּף גָּדוֹל מוֹסִיף 10. כַּמָּה בְּיַחַד?', count: 'all', value: t * 10 + ones };
  }
  const things = (n) => ({ kind: 'count', rows: [row(beats(n, 'a', 'play'))], say: 'תֹּף אֶחָד לְכָל אֶחָד. כַּמָּה?', count: 'all', value: n });
  const SIDES = { משולש: 3, ריבוע: 4, מלבן: 4, מחומש: 5, משושה: 6 };
  const shape = (name, corners) => ({ kind: 'shape', shape: name, corners, sides: SIDES[name], rows: [row(beats(SIDES[name], 'c', 'play'))], say: corners ? 'תּוֹפְפוּ עַל כָּל פִּנָּה. כַּמָּה פִּנּוֹת?' : 'תּוֹפְפוּ עַל כָּל צֶלַע. כַּמָּה צְלָעוֹת?', count: 'all', value: SIDES[name] });

  // Whole tens are the same story with a drum of ten: 20 + 60 is 2 drums and 6 drums.
  // Up to 20 every beat is 1, unless the exercise asks for drums of ten (item.tens).
  function unitOf(from, ...n) { return n.every((x) => x % 10 === 0) && Math.max(...n) > from ? 10 : 1; }
  function inTens(item, make, ...n) {
    const unit = unitOf(item && item.tens ? 10 : 20, ...n), spec = make(...n.map((x) => x / unit), unit);
    if (unit === 10) spec.rows.forEach((r) => { r.cells.forEach((c) => { Object.assign(c, TEN); }); });
    return spec;
  }
  const nums = (s) => (String(s).match(/\d+/g) || []).map(Number);
  const COINS = [[/^(שלושה) מטבעות של (\d+)/, (m) => [m[2], m[2], m[2]]], [/ושני מטבעות של (\d+)/, (m) => [m[1], m[1]]]];

  // Every coin has a row of its own, and it beats as many times as it is worth. The child plays the last one.
  const purse = (all) => ({ kind: 'coins', rows: all.map((n, i) => row(beats(n, i % 2 ? 'c' : 'a', i === all.length - 1 ? 'play' : null), { coin: n })), say: 'כָּל מַטְבֵּעַ מְתוֹפֵף. כַּמָּה בְּיַחַד?', count: 'all', value: all.reduce((x, y) => x + y, 0) });

  function coins(p) {
    let m = /^כמה מטבעות של (\d+) ₪ שווים (\d+) ₪\?/.exec(p);
    if (m) {
      const each = +m[1], n = +m[2] / each;
      return { kind: 'coins', rows: [row(range(n).map(() => ({ g: 'c', does: 'play', label: String(each) })))], say: 'כָּל מַטְבֵּעַ הוּא קְבוּצָה. כַּמָּה מַטְבְּעוֹת?', count: 'tapped', value: n };
    }
    if (/עודף/.test(p)) { const [cost, paid] = nums(p); return away(paid, cost, 1); }
    if (!/כמה ₪/.test(p)) return null;
    m = COINS[0][0].exec(p);
    if (m) return purse(COINS[0][1](m).map(Number));
    const twice = COINS[1][0].exec(p), first = nums(twice ? p.slice(0, twice.index) : p);
    return purse([...first, ...(twice ? COINS[1][1](twice).map(Number) : [])]);
  }

  const STORY = { collect: /איסוף/, remove: /הפרדה/, compare: /השוואה/ };
  function story(p, standard) {
    const n = nums(p.replace(/א׳\d/g, ''));
    let m = /^ל\S+ (\d+) יותר מ\S+ ל\S+ (\d+)\. כמה/.exec(p);
    if (m) return away(+m[2], +m[1], 1);
    m = /^היו כמה .* באו עוד (\d+), ועכשיו (\d+)/.exec(p);
    if (m) return fill(+m[2], +m[1], 1);
    if (n.length !== 2) return null;
    if (STORY.compare.test(standard) || /בכמה|כדי שיהיו/.test(p)) {
      const names = [...p.matchAll(/ל([א-ת]{2,6}) (?:יש )?(\d+)/g)].sort((a, b) => b[2] - a[2]).map((x) => x[1]);
      return compare(Math.max(...n), Math.min(...n), names.length === 2 && names[0] !== names[1] ? names : null);
    }
    if (STORY.remove.test(standard)) return inTens(null, away, n[0], n[1]);
    if (STORY.collect.test(standard)) return inTens(null, (a, b, u) => together([a, b], u), n[0], n[1]);
    return null;
  }

  function read(item) {
    const p = String(item.prompt).replace(/[−–]/g, '-').trim();
    let m;
    // plain sums
    if ((m = /^(\d+) \+ (\d+) = \?$/.exec(p))) return inTens(item, (a, b, u) => together([a, b], u), +m[1], +m[2]);
    if ((m = /^☐ = (\d+) \+ (\d+)$/.exec(p))) return together([+m[1], +m[2]], 1);
    if (/^\d+( \+ \d+){2,3} = \?$/.test(p)) return together(nums(p), 1);
    if ((m = /^(\d+) - (\d+) = \?$/.exec(p) || /^☐ = (\d+) - (\d+)$/.exec(p))) return inTens(item, away, +m[1], +m[2]);
    if ((m = /^(\d+) = (\d+) - ☐$/.exec(p))) return awayUntil(+m[2], +m[1]);
    if ((m = /^(\d+) = ☐ - (\d+)$/.exec(p))) return together([+m[1], +m[2]], 1);
    if ((m = /^(\d+) = (\d+) \+ ☐$/.exec(p) || /^(\d+) = ☐ \+ (\d+)$/.exec(p))) return fill(+m[1], +m[2], 1);
    if ((m = /^(\d+) \+ ☐ = (\d+)$/.exec(p))) return fill(+m[2], +m[1], 1);
    if ((m = /^(\d+) \+ (\d+) = (?:☐ \+ (\d+)|(\d+) \+ ☐)$/.exec(p))) return same([+m[1], +m[2]], +(m[3] || m[4]));
    // counting
    if ((m = /^(\d+), ואז המספר הבא\?$/.exec(p))) { const n = +m[1]; return n > 10 && n % 10 === 9 ? roll(n) : rhyme([n - 2, n - 1, n, n + 1], 3); }
    if ((m = /^(?:המספר שלפני|איזה מספר בא לפני) (\d+)\?$/.exec(p))) { const n = +m[1]; return rhyme([n - 3, n - 2, n - 1, n], 2); }
    if ((m = /(?:^|: )(\d+(?:, \d+){2,3}), \?$/.exec(p))) {
      const seq = nums(m[1]), d = seq[1] - seq[0];
      if (!seq.every((x, i) => !i || x - seq[i - 1] === d)) return null;
      return [2, 5].includes(Math.abs(d)) ? skip(seq.slice(-3), d) : rhyme([...seq, seq[seq.length - 1] + d], seq.length);
    }
    if ((m = /^(\d+) קבוצות של 10(?: ועוד (\d+))? — כמה זה\?$/.exec(p))) return tens(+m[1], +(m[2] || 0));
    if ((m = /^בלוח המאה: (\d+) צלילי עשרות נמוכים ועוד (\d+)/.exec(p))) return tens(+m[1], +m[2]);
    if ((m = /^כמה קבוצות של 10 יש ב־(\d+)\?$/.exec(p))) return tens(Math.floor(+m[1] / 10), +m[1] % 10, 'tens');
    if ((m = /^יש (\d+)\. כמה נשאר אחרי קיבוץ לעשרות\?$/.exec(p))) return tens(Math.floor(+m[1] / 10), +m[1] % 10, 'ones');
    if ((m = /^מ־(\d+), כמה חסר לעשר הבאה\?$/.exec(p))) return fill(10, +m[1] % 10, 1);
    if ((m = /^במספר (\d)(\d), כמה מראה הספרה (\d)\?$/.exec(p)) && m[3] === m[1]) return tens(+m[1], 0, 'digit');
    if ((m = /^במספר (\d)(\d) בלוח המאה: כמה (עשרות|נקישות)/.exec(p))) return tens(+m[1], +m[2], m[3] === 'עשרות' ? 'tens' : 'ones');
    if ((m = /^בלוח המאה: (?:(\d+) עשר(?:ות|ת)|עשרת אחת) ו־(\d+) יחידות/.exec(p))) return tens(+(m[1] || 1), +m[2]);
    if ((m = /^מה ההפרש בין (\d+) ל־(\d+)\?$/.exec(p))) return compare(Math.max(+m[1], +m[2]), Math.min(+m[1], +m[2]));
    if ((m = /^כמה חסר מ־(\d+) עד (\d+)\?$/.exec(p))) return fill(+m[2], +m[1], 1);
    if (item.skill === 'counting' && /[🥁♪👏•✋]/u.test(p)) return things((p.match(/[🥁♪👏•✋]/gu) || []).length);
    // beats told in words
    if ((m = /^(\d+) (?:פְעָמוֹת תוף|תווים|פְעָמוֹת) ועוד (\d+)/.exec(p))) return together([+m[1], +m[2]], 1);
    if ((m = /^(?:היו )?(\d+) (?:פְעָמוֹת|תווים), (?:מחקנו )?(\d+)/.exec(p))) return away(+m[1], +m[2], 1);
    if ((m = /^מ-(\d+) מחיאות עצרנו אחרי (\d+)\?$/.exec(p))) return away(+m[1], +m[2], 1);
    if (item.skill === 'word_problems') return story(p, String(item.standard));
    if (item.skill === 'measurement' && /₪/.test(p)) return coins(p);
    if ((m = /^ל(משולש|ריבוע|מלבן|מחומש|משושה) יש כמה (צלעות|קודקודים)\?$/.exec(p))) return shape(m[1], m[2] === 'קודקודים');
    return PICTURES.read(item);
  }

  function plan(item) {
    if (!item || item.grade !== 'א' || item.noMusic || !Number.isInteger(item.answer)) return null;
    const spec = (item.widget && !item.g1) || /דגם|סדרה/.test(item.prompt) ? PICTURES.read(item) : read(item);
    if (!spec || spec.value !== item.answer) return null;
    if (spec.rows.some((r) => r.cells.length > MAX_CELLS) || !spec.rows.some((r) => r.cells.some((c) => c.does))) return null;
    return { ...spec, say: item.say || spec.say, equation: spec.picture ? spec.equation : equation(item, spec) };
  }

  // The same thing on paper, once it is solved: the exercise in ordinary notation.
  function equation(item, spec) {
    const p = String(item.prompt);
    if (/[☐?]\s*$|☐/.test(p) && /^[\d\s+−\-=?☐]+$/.test(p)) return p.replace(/☐|\?/, String(item.answer));
    const n = spec.rows[0].cells.length, u = spec.rows[0].cells[0].ten ? 10 : 1, taps = spec.rows.flatMap((r) => r.cells).filter((c) => c.does).length;
    if (spec.kind === 'together') {
      const sizes = []; let last = null;
      spec.rows[0].cells.forEach((c, i, all) => { const cut = !i || c.g !== last || (!!c.does !== !!all[i - 1].does); if (cut) sizes.push(0); sizes[sizes.length - 1]++; last = c.g; });
      return `${sizes.map((x) => x * u).join(' + ')} = ${item.answer}`;
    }
    if (spec.kind === 'coins' && spec.rows.length > 1) return `${spec.rows.map((r) => r.cells.length).join(' + ')} = ${item.answer}`;
    if (spec.kind === 'away') return `${n * u} − ${taps * u} = ${item.answer}`;
    if (spec.kind === 'fill') return `${n - taps} + ${taps} = ${n}`;
    if (spec.kind === 'compare') return `${n} − ${n - taps} = ${taps}`;
    if (spec.kind === 'tens' && spec.count === 'all' && spec.rows.length === 2) return `${n * 10} + ${spec.rows[1].cells.length} = ${item.answer}`;
    if (spec.kind === 'roll') return `${item.answer - 1} + 1 = ${item.answer}`;
    return '';
  }

  // A bank hint that already holds the answer ("אחרי 29 בא 30") is kept for after
  // the question; before it, the beats are the hint.
  const NAMES = { שלוש: 3, ארבע: 4, חמש: 5, שש: 6 };
  function tells(item) {
    const words = String(item.hint).split(/[^\dא-ת]+/).map((w) => NAMES[w] || (w.match(/^(?:ב־?|ל־?|ו־?)?(\d+)$/) || [])[1]).filter(Boolean).map(Number);
    const asked = (String(item.prompt).match(/\d+/g) || []).map(Number);
    return words.includes(item.answer) && !asked.includes(item.answer);
  }

  // Two questions are twins when the child would play them the same way with other numbers.
  function twin(item, pool) {
    const mine = plan(item);
    if (!mine) return null;
    const words = (it) => /[א-ת]/.test(it.prompt);
    const twins = pool.filter((other) => {
      if (other.id === item.id || other.level !== item.level || other.prompt === item.prompt) return false;
      const theirs = plan(other);
      return !!theirs && theirs.kind === mine.kind && theirs.count === mine.count && !!theirs.rows[0].cells[0].ten === !!mine.rows[0].cells[0].ten;
    });
    // The nearest numbers, and a sum comes back as a sum, not as a story.
    const far = (other) => Math.abs(other.answer - item.answer) + (words(other) === words(item) ? 0 : 1000);
    return twins.sort((x, y) => far(x) - far(y))[0] || null;
  }

  return { VOICE, MAX_CELLS, plan, twin, tells };
});
