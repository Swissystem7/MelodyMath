// The exercises that had only a picture are heard, and what is heard is exactly
// what is in the picture (src/lib/music/pictureBeats.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const banks = require('../src/lib/banks');
const P = require('../src/lib/music/pictureBeats');
const cubes = require('../src/lib/music/cubeLayers');

const all = banks.allItems();
const by = (id) => all.find((it) => it.id === id);
const heard = (spec, group) => spec.events.filter((e) => e.group === group).reduce((n, e) => n + e.worth, 0);
const ofWidget = (w) => all.filter((it) => it.widget === w);

test('ruler: one beat per cube or centimetre, also when the thing does not start at 0', () => {
  ofWidget('ruler').forEach((it) => assert.equal(heard(P.specForItem(it), 0), it.ruler.length, it.prompt));
  assert.equal(P.specForItem(by('א-measurement-1309')).events.length, 4);
});

test('clock: a strike per hour, and a tick per five minutes', () => {
  ofWidget('clock').forEach((it) => {
    const s = P.specForItem(it);
    assert.equal(heard(s, 'hour'), it.clock.hour, it.prompt);
    assert.equal(heard(s, 'minute'), it.clock.minute || 0, it.prompt);
  });
});

test('pictogram and bars: every row and bar gives its own number', () => {
  const mine = (w) => ofWidget(w).filter((it) => !P.owned(it));
  mine('pictogram').forEach((it) => it.chart.rows.forEach((r, i) => assert.equal(heard(P.specForItem(it), i), r.count, it.prompt)));
  mine('barchart').forEach((it) => it.chart.bars.forEach((b, i) => {
    const s = P.specForItem(it);
    assert.equal(heard(s, i), b.value, it.prompt);
    if (s.kind === 'pitch') assert.equal(s.events[i].hz, b.value, 'the bar sounds at its own frequency');
    else assert.ok(s.note.includes(s.unit === 1 ? 'אחת לכל אחד' : 'שווה ' + s.unit), s.note);
  }));
});

test('a chart another module already answers in sound now reaches that sound', () => {
  const kept = all.filter((it) => P.owned(it));
  assert.deepEqual(kept.map((it) => it.id), ['ד-multiplication-883', 'ד-multiplication-886', 'ה-multiplication-965', 'ו-data-1183', 'ו-data-1186', 'ד-data-1378']);
  kept.forEach((it) => { assert.equal(P.specForItem(it), null); assert.equal(String(P.owned(it).spec.value), String(it.answer)); assert.match(P.html(P.owned(it)), /snd-play/); });
});

test('a pictogram row that the key does not divide falls silent instead of overcounting', () => {
  const src = all.find((it) => it.widget === 'pictogram' && it.chart && it.chart.key > 1 && !P.owned(it));
  assert.ok(src, 'a pictogram with a key above 1');
  const bad = { ...src, chart: { ...src.chart, rows: src.chart.rows.map((r, i) => (i ? r : { ...r, count: r.count + 1 })) } };
  assert.equal(P.specForItem(bad), null);
});

test('pie: the whole pie is one bar and each slice keeps its share', () => {
  ofWidget('pie').forEach((it) => {
    const s = P.specForItem(it);
    assert.equal(s.events.length, it.chart.parts);
    it.chart.slices.forEach((x, i) => assert.equal(heard(s, i), x.parts, it.prompt));
  });
});

test('4/4 bar: eight eighths, the full ones loud and the empty ones soft', () => {
  ofWidget('bar44').forEach((it) => {
    const s = P.specForItem(it);
    assert.equal(s.events.length, 8);
    assert.equal(heard(s, 'full'), it.bar.filled, it.prompt);
    const soft = s.events.filter((e) => e.group === 'empty');
    soft.forEach((e) => assert.ok(e.gain < 0.1));
  });
});

test('column arithmetic plays its own numbers through the module that already plays them', () => {
  const play = (id) => P.specForItem(by(id));
  assert.deepEqual([play('ב-addition-277').spec.start, play('ב-addition-277').spec.delta], [47, 25]);
  assert.deepEqual([play('ג-addition-775').spec.a, play('ג-addition-775').spec.b], [1423, 2354]);
  assert.equal(play('ג-subtraction-789').spec.start, 3527);
  all.forEach((it) => {
    const s = P.specForItem(it);
    if (s && s.kind === 'borrow') assert.equal(String(s.spec.value), String(it.answer), it.id + ' ' + s.prompt);
  });
});

test('boxes given by their sides are heard layer by layer', () => {
  [['ד-measurement-1334', 2, 15], ['ד-measurement-1335', 3, 16], ['ד-measurement-1337', 2, 40], ['ד-measurement-1338', 3, 9], ['ד-measurement-1339', 2, 20]].forEach(([id, layers, per]) => {
    const s = cubes.specForItem(by(id));
    assert.deepEqual([s.layers, s.perLayer, s.total], [layers, per, Number(by(id).answer)], id);
  });
  const two = P.specForItem(by('ד-measurement-1340'));
  assert.equal(heard(two, 1) - heard(two, 0), Number(by('ד-measurement-1340').answer));
});

test('no-music checks stay silent, and an item another module plays is left to it', () => {
  all.filter((it) => it.noMusic).forEach((it) => assert.equal(P.specForItem(it), null));
  assert.equal(P.specForItem(by('ב-addition-271')), null);
  assert.equal(P.specForItem(null), null);
});

test('html has one play button; play sends every event to playVoice; without audio it is silent', () => {
  const s = P.specForItem(by('א-measurement-321'));
  assert.equal((P.html(s).match(/class="snd-play"/g) || []).length, 1);
  const got = [];
  P.play(s, { audioContext: { currentTime: 1 }, playVoice: (ac, v, hz, at) => got.push(at) });
  assert.equal(got.length, 4);
  assert.deepEqual(P.play(s, {}), { notes: 4, silent: true });
  assert.equal(P.html(null), '');
  all.forEach((it) => { const x = P.specForItem(it); if (x) assert.match(P.html(x), /snd-play/, it.id); });
});

test('mount puts the button under the picture in its own box', () => {
  const kids = [], classes = new Set(['hidden']);
  global.document = { createElement: () => ({ insertAdjacentHTML(p, h) { this.html = h; }, addEventListener(n, f) { this.click = f; } }) };
  try {
    const host = { appendChild: (x) => kids.push(x), classList: { remove: (c) => classes.delete(c) } };
    assert.equal(P.mount(host, by('א-measurement-327')), true);
    assert.equal(P.mount(host, by('ב-addition-271')), false);
    kids[0].click({ target: { closest: () => ({}) } });
  } finally { delete global.document; }
  assert.equal(kids.length, 1);
  assert.equal(classes.has('hidden'), false);
});

test('index.html loads and mounts it, and sw.js caches it', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.match(read('index.html'), /src="src\/lib\/music\/pictureBeats\.js"/);
  assert.match(read('index.html'), /MM_PICTURE_BEATS\.mount\(host, item\)/);
  assert.match(read('sw.js'), /\.\/src\/lib\/music\/pictureBeats\.js/);
});

test('the line beside a sound never says the answer', () => {
  const words = ['אפס', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר'];
  const numbers = (s) => String(s).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:[/:.]\d+)?/g) || [];
  let seen = 0;
  all.forEach((it) => {
    const s = P.specForItem(it);
    if (!s || !s.note) return;
    seen += 1;
    const answer = String(it.answer).replace(/,/g, '');
    if (!numbers(it.prompt).includes(answer)) assert.ok(!numbers(s.note).includes(answer), it.id + ': ' + s.note);
    // «פעם אחת לכל שעה» counts the strokes, it does not tell the hour
    if (words[answer] && +answer > 1) assert.ok(!new RegExp('(^|[^א-ת])' + words[answer] + '($|[^א-ת])').test(s.note), it.id + ': ' + s.note);
  });
  assert.ok(seen > 100, String(seen));
});

test('«מכמה שכבות» shows no row of layers to count', () => {
  const C = require('../src/lib/music/cubeLayers.js');
  const asks = all.filter((it) => /מכמה שכבות/.test(it.prompt));
  assert.equal(asks.length, 2);
  asks.forEach((it) => {
    const s = C.specForItem(it);
    assert.ok(!C.html(s, 'together').includes('🧊') && !C.html(s, 'alone').includes('🧊'), it.id);
    assert.ok(C.html(s, 'together').includes('snd-play'));
    assert.equal(new Set(C.plan(s, 'together').map((n) => n.group)).size, it.answer, 'the layers are still heard');
  });
});
