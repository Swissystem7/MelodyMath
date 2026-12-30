// Listen mode: the device says a times-table question, waits, says the answer.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../src/lib/listenMode.js');
const S = require('../src/components/ListenMode.js');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const T = L.DATA.strings_he;
const ALL = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const CORE = [2, 4, 5, 10];
const HEBREW = [{ lang: 'en-US' }, { lang: 'he-IL' }];
const memory = (entries) => {
  const m = new Map(Object.entries(entries || {}));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), size: () => m.size };
};

test('numbers are said in Hebrew words', () => {
  const words = { 0: 'אפס', 7: 'שבע', 12: 'שתים עשרה', 21: 'עשרים ואחת', 56: 'חמישים ושש', 72: 'שבעים ושתיים', 100: 'מאה' };
  Object.entries(words).forEach(([n, he]) => assert.equal(L.say(Number(n)), he));
  for (let n = 0; n <= 100; n++) assert.match(L.say(n), /^[א-ת ]+$/, String(n));
  assert.equal(L.say(101), '101');
  assert.equal(L.say(-1), '-1');
});

test('a session is eight different facts of the given tables, the same ones for the same seed', () => {
  for (const factors of [ALL, CORE, [7]]) {
    for (let seed = 0; seed < 100; seed++) {
      const items = L.buildSession(factors, seed);
      assert.deepEqual(items, L.buildSession(factors, seed));
      assert.equal(items.length, 8);
      assert.equal(new Set(items.map((x) => [x.a, x.b].sort((p, q) => p - q).join('x'))).size, 8, 'no fact twice, also not turned around');
      items.forEach((x) => {
        assert.ok(factors.includes(x.a) && x.b >= 1 && x.b <= 10 && x.c === x.a * x.b);
        assert.equal(x.question, L.say(x.a) + ' כפול ' + L.say(x.b) + '?');
        assert.equal(x.answer, L.say(x.a) + ' כפול ' + L.say(x.b) + ' שווה ' + L.say(x.c));
        assert.doesNotMatch(x.question + x.answer, /[\d{}]/);
      });
    }
  }
  assert.notDeepEqual(L.buildSession(ALL, 1), L.buildSession(ALL, 2));
  assert.equal(L.buildSession(ALL, 1, 3).length, 3);
  assert.equal(L.buildSession([7], 1, 50).length, 10);
  assert.deepEqual(L.buildSession([], 1), []);
});

test('one fact is a bar of groove, the question, a wait and the answer; long wait makes it longer', () => {
  const [item] = L.buildSession([7], 3);
  const steps = (wait) => [
    { type: 'groove', bars: 1 }, { type: 'speak', text: item.question }, { type: 'pause', ms: wait }, { type: 'speak', text: item.answer },
  ];
  assert.deepEqual(L.plan(item, { wait: false }), steps(4000));
  assert.deepEqual(L.plan(item), steps(4000));
  assert.deepEqual(L.plan(item, { wait: true }), steps(8000));
});

test('listen mode needs sound and a Hebrew voice, and says which one is missing', () => {
  assert.deepEqual(L.available({ quiet: false }, HEBREW), { ok: true, reason: null });
  assert.deepEqual(L.available({ quiet: true }, HEBREW), { ok: false, reason: 'quiet' });
  assert.deepEqual(L.available({}, [{ lang: 'en-US' }, {}]), { ok: false, reason: 'no_voice' });
  assert.deepEqual(L.available({}, []), { ok: false, reason: 'no_voice' });
  assert.deepEqual(L.available(undefined, undefined), { ok: false, reason: 'no_voice' });
});

test('only the tables that the grade opens are asked, and the home settings narrow them', () => {
  assert.deepEqual(S.openFactors(null), CORE);
  assert.deepEqual(S.openFactors(memory({ 'mm-grade': 'ב' })), CORE);
  assert.deepEqual(S.openFactors(memory({ 'mm-grade': 'ג', 'mm-song-v1': '{oops' })), CORE);
  assert.deepEqual(S.openFactors(memory({ 'mm-grade': 'ד' })), ALL);
  const { allItems } = require('../src/lib/banks.js');
  const right = CORE.flatMap((t) => allItems().filter((it) => it.table === t).slice(0, 2)).map((it) => ({ id: it.id, correct: true }));
  const song = (hist) => JSON.stringify({ hist: { 'ג:multiplication': hist.slice(0, 5), 'ג:division': hist.slice(5) } });
  assert.deepEqual(S.openFactors(memory({ 'mm-grade': 'ג', 'mm-song-v1': song(right) })), ALL, 'the core tables are mastered');
  assert.deepEqual(S.openFactors(memory({ 'mm-grade': 'ג', 'mm-song-v1': song(right.slice(1)) })), CORE);
  const limits = JSON.stringify({ tables: [4, 7] });
  assert.deepEqual(S.openFactors(memory({ 'mm-grade': 'ד', 'mm-practice-limits-v1': limits })), [4, 7]);
  assert.deepEqual(S.openFactors(memory({ 'mm-grade': 'ב', 'mm-practice-limits-v1': limits })), [4]);
});

test('the runner plays every step in order, goes on when a sentence never ends, and repeats the question after a pause', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const items = L.buildSession([3], 5, 2);
  const log = [];
  let done = null;
  const runner = S.createRunner(items, {}, {
    groove: (item, bars) => { log.push('groove ' + item.a + ' ' + bars); return 1000; },
    speak: (text, cb) => { log.push(text); done = cb; },
    stop: () => { log.push('stop'); },
    finished: (n) => { log.push('finished ' + n); },
  });
  runner.start();
  assert.deepEqual(log, ['groove 3 1']);
  t.mock.timers.tick(1000);
  assert.equal(log.at(-1), items[0].question);
  const late = done;
  done();
  t.mock.timers.tick(3999);
  assert.equal(log.at(-1), items[0].question, 'the child has time to answer');
  runner.pause();
  t.mock.timers.tick(60000);
  assert.deepEqual(log, ['groove 3 1', items[0].question, 'stop'], 'nothing moves while it is paused');
  runner.resume();
  t.mock.timers.tick(1000);
  assert.equal(log.at(-1), items[0].question, 'the same question again');
  late();
  assert.equal(log.at(-1), items[0].question, 'an old end event is ignored');
  done();
  t.mock.timers.tick(4000);
  assert.equal(log.at(-1), items[0].answer);
  done();
  assert.equal(log.at(-1), 'groove 3 1');
  t.mock.timers.tick(1000);
  assert.equal(log.at(-1), items[1].question);
  t.mock.timers.tick(S.SPEAK_MAX_MS);
  assert.equal(log.at(-1), 'stop', 'a stuck sentence is cut and the session goes on');
  t.mock.timers.tick(4000);
  assert.equal(log.at(-1), items[1].answer);
  done();
  assert.equal(log.at(-1), 'finished 2');
});

// A tiny stand-in for the card: the parts that mount() looks up, and clicks.
function fakeCard() {
  const on = {};
  const parts = {};
  const part = (sel) => {
    if (!parts[sel]) {
      parts[sel] = {
        textContent: '', disabled: false, dataset: {}, open: false, focused: 0, on: {},
        focus() { this.focused += 1; }, showModal() { this.open = true; }, close() { this.open = false; },
        addEventListener(type, fn) { this.on[type] = fn; },
      };
    }
    return parts[sel];
  };
  return {
    innerHTML: '', addEventListener: (type, fn) => { on[type] = fn; }, querySelector: part, closest: () => null,
    click: (act) => on.click({ target: { closest: () => ({ getAttribute: () => act }) } }),
    start: part('[data-act="play"]'), pause: part('[data-act="pause"]'), msg: part('#lmMsg'), screen: part('.lm-run'),
  };
}

function withBrowser(t, voices, store, run) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const spoken = [];
  const before = {};
  const fakes = {
    localStorage: store,
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    speechSynthesis: { voices: voices, getVoices() { return this.voices; }, cancel() {}, speak(u) { if (u.text) spoken.push(u); }, addEventListener(type, fn) { this[type] = fn; } },
  };
  Object.keys(fakes).forEach((k) => { before[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value: fakes[k], configurable: true, writable: true }); });
  try { run(spoken, fakes.speechSynthesis); } finally {
    Object.keys(fakes).forEach((k) => { if (before[k]) Object.defineProperty(globalThis, k, before[k]); else delete globalThis[k]; });
  }
}

test('a whole session: the screen opens, eight questions and answers are heard, and nothing is saved', (t) => {
  const store = memory({ 'mm-grade': 'ד' });
  withBrowser(t, HEBREW, store, (spoken) => {
    const card = fakeCard();
    const h = S.mount(card);
    assert.equal(card.start.disabled, false);
    card.click('play');
    assert.equal(card.screen.open, true);
    assert.equal(card.pause.focused, 1);
    assert.equal(card.pause.textContent, 'השהה');
    for (let n = 0; n < 16; n++) {
      t.mock.timers.tick(7000);
      assert.equal(spoken.length, n + 1);
      assert.match(spoken[n].text, n % 2 ? /שווה/ : /\?$/);
      assert.equal(spoken[n].lang, 'he-IL');
      assert.doesNotMatch(card.pause.textContent + card.msg.textContent, /\d/);
      spoken[n].onend();
    }
    assert.equal(h.running, false);
    assert.equal(card.screen.open, false);
    assert.equal(card.msg.textContent, 'סיימנו 8 שאלות בשמיעה 🎧');
    assert.equal(card.start.focused, 1);
    assert.equal(store.size(), 1, 'no answer and no score are kept');
  });
});

test('pause keeps quiet until resume, and end or Escape closes the screen', (t) => {
  withBrowser(t, HEBREW, memory(), (spoken) => {
    const card = fakeCard();
    const h = S.mount(card);
    card.click('play');
    card.click('pause');
    assert.equal(card.pause.textContent, 'להמשיך');
    t.mock.timers.tick(60000);
    assert.equal(spoken.length, 0);
    card.click('pause');
    assert.equal(card.pause.textContent, 'השהה');
    t.mock.timers.tick(7000);
    assert.equal(spoken.length, 1);
    card.click('end');
    assert.equal(card.screen.open, false);
    t.mock.timers.tick(60000);
    assert.equal(spoken.length, 1);
    assert.equal(card.msg.textContent, '');
    card.click('play');
    card.screen.on.close();
    assert.equal(h.running, false);
  });
});

test('with no Hebrew voice or in quiet mode the button is off and the card says why', (t) => {
  const store = memory();
  withBrowser(t, [{ lang: 'en-US' }], store, (spoken, synth) => {
    const card = fakeCard();
    const h = S.mount(card);
    assert.equal(card.start.disabled, true);
    assert.equal(card.msg.textContent, T.no_voice);
    synth.voices = HEBREW;
    synth.voiceschanged();
    assert.equal(card.start.disabled, false, 'the voices arrived later');
    assert.equal(card.msg.textContent, '');
    store.setItem('mm-access-v1', '{"quiet":true}');
    card.click('play');
    assert.equal(h.running, false, 'quiet mode was switched on elsewhere');
    assert.equal(card.start.disabled, true);
    assert.equal(card.msg.textContent, T.quiet_on);
    store.setItem('mm-access-v1', '{}');
    globalThis.__mmAudioMuted = true;
    try { h.refresh(); assert.equal(card.msg.textContent, T.quiet_on, 'the mute button counts as quiet'); } finally { delete globalThis.__mmAudioMuted; }
  });
});

test('the running screen holds two buttons and no digits', () => {
  const html = S.renderHtml();
  const dialog = html.match(/<dialog[^>]*>([\s\S]*)<\/dialog>/);
  assert.equal(dialog[1].match(/<button/g).length, 2);
  assert.doesNotMatch(dialog[0].replace(/<[^>]+>/g, ' '), /\d/);
  assert.equal(dialog[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), 'השהה סיום');
  assert.match(html, /מצב שמיעה/);
  assert.match(html, /aria-describedby="lmMsg"/);
});

test('the card sits after the times-table groove, and its files load in order and offline', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  assert.match(html, /id="ttgCard"[^\n]*\n<section class="card mm-game" id="lmCard" aria-label="מצב שמיעה"><\/section>/);
  const at = (src) => html.indexOf('<script src="' + src + '"></script>');
  ['src/lib/access.js', 'src/lib/practiceLimits.js', 'src/lib/banks.js', 'src/lib/mastery.js', 'src/components/TimesTableGroove.js', 'src/lib/listenMode.js'].forEach((s) => {
    assert.ok(at(s) > 0 && at(s) < at('src/components/ListenMode.js'), s);
  });
  ['src/lib/listenMode.js', 'src/components/ListenMode.js'].forEach((s) => assert.ok(sw.includes("'./" + s + "'"), s));
  assert.doesNotMatch(read('src/lib/listenMode.js'), /Math\.random/);
});

test('settings for an adult: the card offers every table and the division switch, from what is kept', () => {
  const SCREEN = require('../src/components/ListenMode.js');
  const page = SCREEN.renderHtml({ tables: [3, 7], division: false });
  assert.match(page, /הגדרות תרגול בבית/);
  const pressed = [...page.matchAll(/data-table="(\d+)" aria-pressed="true"/g)].map((m) => m[1]);
  assert.deepEqual(pressed, ['3', '7']);
  assert.match(page, /data-act="division" aria-pressed="false"/);
});
