'use strict';
// playLoop ("מסע הנקודות"): grade practice items wrapped in a game loop with
// points, streaks, stars and levels kept on this device.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const PL = require('../src/lib/playLoop.js');
const SCREEN = require('../src/components/PlayLoopScreen.js');
const banks = require('../src/lib/banks.js');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function memStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}
const first = () => 0;   // deterministic "random": always the first candidate

test('levels climb with points, and the share to the next level is 0..1', () => {
  assert.equal(PL.levelOf(0).he, 'צעד ראשון');
  assert.equal(PL.levelOf(49).index, 0);
  assert.equal(PL.levelOf(50).index, 1);
  assert.equal(PL.levelOf(60).toNext, 60);
  assert.equal(PL.levelOf(85).share, 0.5);
  const top = PL.levelOf(99999);
  assert.equal(top.index, PL.LEVELS.length - 1);
  assert.equal(top.next, null);
  assert.equal(top.share, 1);
  assert.equal(PL.levelOf(-5).index, 0, 'junk points are 0');
  for (let i = 1; i < PL.LEVELS.length; i++) assert.ok(PL.LEVELS[i].min > PL.LEVELS[i - 1].min);
});

test('points: 10/15/20 by item level, half after a hint, streak bonus capped at +10', () => {
  assert.equal(PL.pointsFor(1, false, 1), 10);
  assert.equal(PL.pointsFor(2, false, 1), 15);
  assert.equal(PL.pointsFor(3, false, 1), 20);
  assert.equal(PL.pointsFor(3, true, 1), 10);
  assert.equal(PL.pointsFor(1, false, 3), 14);
  assert.equal(PL.pointsFor(1, false, 50), 20, 'bonus caps at +10');
  assert.equal(PL.pointsFor(undefined, false, 0), 10, 'unknown level counts as 1');
});

test('award never mutates, a wrong answer gives 0 and resets the streak, and level-ups are reported', () => {
  const p0 = PL.createProgress();
  const r1 = PL.award(p0, { correct: true, itemLevel: 3 });
  assert.deepEqual(p0, PL.createProgress(), 'input untouched');
  assert.equal(r1.gained, 20);
  assert.equal(r1.progress.streak, 1);
  const r2 = PL.award(r1.progress, { correct: true, itemLevel: 3 });
  assert.equal(r2.gained, 22);
  assert.equal(r2.progress.points, 42);
  const r3 = PL.award(r2.progress, { correct: true, itemLevel: 1 });
  assert.equal(r3.progress.points, 56);
  assert.equal(r3.levelUp, true);
  assert.equal(r3.level.he, 'מתאמנים');
  const w = PL.award(r3.progress, { correct: false });
  assert.equal(w.gained, 0);
  assert.equal(w.progress.points, 56, 'nothing is taken away');
  assert.equal(w.progress.streak, 0);
  assert.equal(w.progress.bestStreak, 3);
});

test('stars per stage of 5 and stage totals', () => {
  assert.deepEqual([5, 4, 3, 2, 0].map(PL.starsFor), [3, 2, 1, 0, 0]);
  const f = PL.finishStage({ points: 10, stages: 1, stars: 2 }, 4);
  assert.equal(f.stars, 2);
  assert.equal(f.progress.stages, 2);
  assert.equal(f.progress.stars, 4);
});

test('progress is saved under one key and survives junk, a broken store and private mode', () => {
  const s = memStorage();
  assert.deepEqual(PL.load(s), PL.createProgress());
  assert.equal(PL.save({ points: 70, streak: 2, bestStreak: 1, stages: 1, stars: 3 }, s), true);
  assert.deepEqual(PL.load(s), { points: 70, streak: 2, bestStreak: 2, stages: 1, stars: 3 });
  s.setItem(PL.STORAGE_KEY, '{oops');
  assert.deepEqual(PL.load(s), PL.createProgress());
  s.setItem(PL.STORAGE_KEY, JSON.stringify({ points: -4, streak: 'x', stars: 2.7, extra: 1 }));
  assert.deepEqual(PL.load(s), { points: 0, streak: 0, bestStreak: 0, stages: 0, stars: 2 });
  const deny = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } };
  assert.deepEqual(PL.load(deny), PL.createProgress());
  assert.equal(PL.save(PL.createProgress(), deny), false);
  assert.ok(PL.STORAGE_KEY.startsWith('mm.playLoop'), 'its own key, not a mastery key');
});

test('every grade א׳–ו׳ has plenty of typed-answer items, and none needs a picture or sound', () => {
  banks.GRADES.forEach((g) => {
    const items = SCREEN.itemsFor(g);
    assert.ok(items.length >= 100, g + ': ' + items.length);
    items.forEach((it) => {
      assert.ok(!it.hear && !it.table && !it.line && !it.bar, it.id);
      assert.ok(it.prompt.length <= 140, it.id);
    });
  });
  assert.equal(PL.playable({ prompt: 'x', answer: NaN }), false);
  assert.equal(PL.playable({ prompt: '', answer: 3 }), false);
  assert.equal(PL.playable({ prompt: '2+2', answer: 4, table: [1] }), false);
  assert.equal(PL.playable({ prompt: '2+2', answer: 4 }), true);
});

test('difficulty follows two-in-a-row and the picker avoids repeats', () => {
  assert.equal(PL.nextDifficulty(1, [{ correct: true }, { correct: true }]), 2);
  assert.equal(PL.nextDifficulty(3, [{ correct: true }, { correct: true }]), 3);
  assert.equal(PL.nextDifficulty(2, [{ correct: false }, { correct: false }]), 1);
  assert.equal(PL.nextDifficulty(2, [{ correct: true }, { correct: false }]), 2);
  assert.equal(PL.nextDifficulty(2, [{ correct: true }]), 2);
  const items = [
    { id: 'a', prompt: '1+1', answer: 2, level: 1 },
    { id: 'b', prompt: '2+2', answer: 4, level: 2 },
    { id: 'c', prompt: '3+3', answer: 6, level: 3 },
  ];
  assert.equal(PL.pickItem(items, 2, first, []).id, 'b');
  assert.equal(PL.pickItem(items, 2, first, ['b']).id, 'a', 'closest level when the exact one is used');
  assert.equal(PL.pickItem(items, 1, first, ['a', 'b', 'c']).id, 'a', 'all used: start over');
  assert.equal(PL.pickItem([], 1, first, []), null);
});

test('a full stage: wrong twice shows the answer, a hint halves points, 4 of 5 earns 2 stars', () => {
  let st = SCREEN.startStage(SCREEN.createState('ב', PL.createProgress()), first);
  assert.equal(st.stage.number, 1);
  assert.match(SCREEN.answer(st, '   ', first).message, /כתבו תשובה/);

  // Q1: wrong, then wrong again -> answer shown, 0 points, moves on.
  const q1 = st.stage.current;
  st = SCREEN.answer(st, 'לא-מספר', first);
  assert.equal(st.stage.number, 1);
  assert.match(st.message, /כמעט/);
  st = SCREEN.answer(st, 'לא-מספר', first);
  assert.equal(st.stage.number, 2);
  assert.match(st.message, new RegExp('התשובה היא ' + q1.answer));
  assert.equal(st.progress.points, 0);

  // Q2: hint, then right -> half points.
  const q2 = st.stage.current;
  st = SCREEN.useHint(st);
  assert.equal(st.stage.hinted, true);
  st = SCREEN.answer(st, String(q2.answer), first);
  assert.equal(st.progress.points, PL.pointsFor(q2.level, true, 1));

  // Q3-Q5 right.
  for (let i = 0; i < 3; i++) st = SCREEN.answer(st, String(st.stage.current.answer), first);
  assert.equal(st.stage.done, true);
  assert.equal(st.stage.correct, 4);
  assert.equal(st.stage.stars, 2);
  assert.equal(st.progress.stages, 1);
  assert.equal(st.progress.stars, 2);
  assert.equal(st.progress.streak, 4);
  assert.match(st.message, /סיימתם שלב: 4 מתוך 5 ⭐⭐/);
  assert.equal(SCREEN.answer(st, '1', first), st, 'no answers after the stage ends');
  const used = new Set(st.stage.used);
  assert.equal(used.size, 5, 'five different questions');
});

test('the screen is Hebrew and accessible: labelled input, a progress bar, a live status', () => {
  let st = SCREEN.createState('ד', { points: 85 });
  let html = SCREEN.renderHtml(st);
  assert.match(html, /מסע הנקודות/);
  assert.match(html, /role="progressbar"[^>]*aria-valuenow="50"/);
  assert.match(html, /aria-pressed="true"[^>]*>ד׳/);
  assert.match(html, /data-act="start"/);
  st = SCREEN.startStage(st, first);
  html = SCREEN.renderHtml(st);
  assert.match(html, /<label for="plAnswer">התשובה שלכם<\/label>/);
  assert.match(html, /<input id="plAnswer"/);
  assert.match(html, /<button type="submit">/);
  assert.match(html, /role="status" aria-live="polite"/);
  assert.doesNotMatch(html, /data-act="start"/, 'no restart mid-stage');
  assert.match(html, /data-act="grade"[^>]*disabled/);
  assert.match(SCREEN.renderHtml(SCREEN.createState('א', { points: '<b>' })), /נקודות: <b><bdi dir="ltr">0</, 'junk is sanitized');
});

test('index.html mounts the game on the practice tab after banks and adaptive, and sw.js precaches it', () => {
  const html = read('index.html');
  const panel = html.slice(html.indexOf('<section id="remediation"'), html.indexOf('<section id="lessons"'));
  assert.match(panel, /<section class="card mm-game" id="plCard" aria-label="[^"]+"><\/section>/);
  const at = (src) => html.indexOf('<script src="' + src + '"');
  assert.ok(at('src/components/PlayLoopScreen.js') > at('src/lib/banks.js'));
  assert.ok(at('src/components/PlayLoopScreen.js') > at('src/lib/adaptive.js'));
  assert.ok(at('src/components/PlayLoopScreen.js') > at('src/lib/mathBidi.js'));
  assert.ok(at('src/components/PlayLoopScreen.js') > at('src/lib/playLoop.js'));
  const sw = read('sw.js');
  assert.match(sw, /'\.\/src\/lib\/playLoop\.js'/);
  assert.match(sw, /'\.\/src\/components\/PlayLoopScreen\.js'/);
});

// A tiny stand-in for the DOM: enough for mount() to draw, focus, take clicks and submit the form.
function fakeCard() {
  const handlers = {};
  const input = { value: '', focused: 0, focus() { this.focused++; } };
  const el = {
    innerHTML: '',
    addEventListener: (type, fn) => { handlers[type] = fn; },
    querySelector: (sel) => (sel === '#plAnswer' ? input : { focus() {} }),
  };
  const click = (attrs, disabled) => handlers.click({
    target: { closest: () => (attrs ? { disabled: !!disabled, getAttribute: (k) => (k in attrs ? attrs[k] : null) } : null) },
  });
  let prevented = 0;
  const submit = (isForm) => handlers.submit({ target: { hasAttribute: (k) => isForm && k === 'data-pl-form' }, preventDefault: () => { prevented++; } });
  return { el, input, click, submit, prevented: () => prevented };
}

function withStorage(entries, fn) {
  const store = new Map(entries);
  const saved = globalThis.localStorage;
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };
  try { return fn(store); } finally {
    if (saved === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = saved;
  }
}

test('mount(): starts on the page grade, plays a whole stage and saves the progress', () => {
  withStorage([['mm-grade', 'ה']], (store) => {
    const card = fakeCard();
    const h = SCREEN.mount(card.el);
    assert.equal(h.state.grade, 'ה');
    assert.match(card.el.innerHTML, /מסע הנקודות/);
    card.click(null);
    card.click({ 'data-act': 'grade', 'data-grade': 'ב' }, true);
    assert.equal(h.state.grade, 'ה', 'a disabled button does nothing');
    card.click({ 'data-act': 'grade', 'data-grade': 'ב' });
    assert.equal(h.state.grade, 'ב');
    card.click({ 'data-act': 'start' });
    assert.equal(h.state.stage.number, 1);
    card.submit(false);
    assert.equal(card.prevented(), 0, 'another form is left alone');
    card.click({ 'data-act': 'hint' });
    assert.equal(h.state.stage.hinted, true);
    for (let i = 0; i < PL.STAGE_SIZE; i++) {
      card.input.value = String(h.state.stage.current.answer);
      card.submit(true);
    }
    assert.equal(card.prevented(), PL.STAGE_SIZE);
    assert.equal(h.state.stage.done, true);
    assert.ok(card.input.focused >= PL.STAGE_SIZE, 'focus goes back to the answer box');
    const saved = JSON.parse(store.get(PL.STORAGE_KEY));
    assert.equal(saved.stages, 1);
    assert.equal(saved.stars, 3);
    assert.equal(saved.points, h.state.progress.points);
  });
});

test('mount(): an unknown page grade falls back to א׳, and the screen mounts itself on #plCard', () => {
  withStorage([['mm-grade', 'zz']], () => {
    const card = fakeCard();
    const savedDoc = globalThis.document;
    globalThis.document = { getElementById: (id) => (id === 'plCard' ? card.el : null) };
    const file = require.resolve('../src/components/PlayLoopScreen.js');
    delete require.cache[file];
    try {
      require(file);
      assert.match(card.el.innerHTML, /aria-pressed="true"[^>]*>א׳/);
    } finally {
      delete require.cache[file];
      if (savedDoc === undefined) delete globalThis.document;
      else globalThis.document = savedDoc;
    }
  });
});

test('a grade with no playable items says so instead of breaking', () => {
  const st = SCREEN.startStage(SCREEN.createState('ז', PL.createProgress()), first);
  assert.equal(st.grade, 'א', 'unknown grade is א׳');
  const empty = Object.assign({}, st, { stage: Object.assign({}, st.stage, { current: null }) });
  assert.match(SCREEN.renderHtml(empty), /אין עדיין שאלות/);
  assert.equal(SCREEN.answer(empty, '3'), empty);
  assert.equal(SCREEN.useHint(empty), empty);
});
