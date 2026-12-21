'use strict';
// FocusHunt ("צייד התווים"): a short focus/attention game for grades א׳–ו׳.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const FH = require('../src/lib/music/focusHunt.js');
const SCREEN = require('../src/components/FocusHuntScreen.js');
const ChildText = require('../src/lib/childScreenText.js');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function memStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

function targetsOf(round) {
  return round.tiles.map((t, i) => (t.he === round.target ? i : -1)).filter((i) => i >= 0);
}

test('every grade א׳–ו׳ has a level, and the board grows and the clock shrinks with the grade', () => {
  assert.equal(FH.LEVELS.length, 6);
  for (let g = 2; g <= 6; g++) {
    const a = FH.levelFor(g - 1), b = FH.levelFor(g);
    assert.ok(b.tiles >= a.tiles, `tiles grow at ${g}`);
    assert.ok(b.seconds <= a.seconds, `time shrinks at ${g}`);
    assert.ok(b.targets >= a.targets, `targets grow at ${g}`);
  }
  assert.equal(FH.levelFor(0).grade, 1, 'below range clamps to א׳');
  assert.equal(FH.levelFor(9).grade, 6, 'above range clamps to ו׳');
  assert.equal(FH.levelFor('x').grade, 1, 'junk is א׳');
});

test('a round holds exactly the level\'s number of targets, on a board of the level\'s size', () => {
  for (let g = 1; g <= 6; g++) {
    for (let seed = 1; seed <= 25; seed++) {
      const r = FH.createRound(g, seed), lv = FH.levelFor(g);
      assert.equal(r.tiles.length, lv.tiles);
      assert.equal(targetsOf(r).length, lv.targets, 'grade ' + g + ' seed ' + seed);
      assert.equal(r.total, lv.targets);
      assert.equal(r.timeLeftMs, lv.seconds * 1000);
      assert.equal(r.status, 'play');
      for (const t of r.tiles) assert.ok(FH.NOTES.some((n) => n.he === t.he), t.he);
    }
  }
});

test('the same seed gives the same board; different seeds vary', () => {
  assert.deepEqual(FH.createRound(4, 77), FH.createRound(4, 77));
  const boards = new Set();
  for (let s = 1; s <= 20; s++) boards.add(FH.createRound(4, s).tiles.map((t) => t.he).join(','));
  assert.ok(boards.size > 10, 'boards: ' + boards.size);
});

test('look-alike distractors appear only from grade ג׳', () => {
  const alikeShare = (g) => {
    let alike = 0, other = 0;
    for (let s = 1; s <= 200; s++) {
      const r = FH.createRound(g, s), set = FH.LOOK_ALIKE[r.target];
      r.tiles.forEach((t) => {
        if (t.he === r.target) return;
        if (set.includes(t.he)) alike++;
        else other++;
      });
    }
    return alike / (alike + other);
  };
  // With no bias a look-alike is drawn 1-2 times in 6; grade ו׳ pushes well above that.
  assert.ok(alikeShare(6) > alikeShare(1) + 0.2, 'grade ו׳ ' + alikeShare(6) + ' vs א׳ ' + alikeShare(1));
});

test('tapping every target wins; a wrong tap counts a miss; found tiles cannot be tapped twice', () => {
  let r = FH.createRound(3, 5);
  const wrong = r.tiles.findIndex((t) => t.he !== r.target);
  r = FH.tap(r, wrong);
  assert.equal(r.misses, 1);
  assert.equal(r.last, 'miss');
  assert.match(FH.messageFor(r), /זה לא/);
  const hits = targetsOf(r);
  r = FH.tap(r, hits[0]);
  assert.equal(r.hits, 1);
  const again = FH.tap(r, hits[0]);
  assert.equal(again.hits, 1, 'a found tile does not count twice');
  hits.slice(1).forEach((i) => { r = FH.tap(r, i); });
  assert.equal(r.status, 'won');
  assert.equal(FH.tap(r, wrong).misses, 1, 'no taps after the round ends');
  assert.match(FH.messageFor(r), /מצאתם את כל/);
});

test('the clock runs out to a timeout and stops there', () => {
  let r = FH.createRound(1, 3);
  r = FH.tick(r, 10000);
  assert.equal(FH.secondsLeft(r), 30);
  r = FH.tick(r, -500);
  assert.equal(FH.secondsLeft(r), 30, 'negative time is ignored');
  r = FH.tick(r, 60000);
  assert.equal(r.status, 'timeout');
  assert.equal(r.timeLeftMs, 0);
  assert.equal(FH.tick(r, 1000).timeLeftMs, 0);
  assert.match(FH.messageFor(r), /נגמר הזמן/);
});

test('score: 10 a find, minus 3 a miss, a time bonus only for a full board, never below zero', () => {
  let r = FH.createRound(1, 9);
  const wrong = r.tiles.findIndex((t) => t.he !== r.target);
  r = FH.tap(r, wrong);
  assert.equal(FH.score(r), 0, 'never negative');
  targetsOf(r).forEach((i) => { r = FH.tap(r, i); });
  assert.equal(FH.score(r), 3 * 10 - 3 + 40);
  assert.equal(FH.accuracy(r), 3 / 4);
  let t = FH.createRound(1, 9);
  t = FH.tap(t, targetsOf(t)[0]);
  t = FH.tick(t, 50000);
  assert.equal(FH.score(t), 10, 'no bonus on timeout');
  assert.equal(FH.accuracy(FH.createRound(2, 1)), 1, 'no taps is full accuracy');
});

test('the best score is kept per grade, only raised, and survives a broken store', () => {
  const s = memStorage();
  assert.deepEqual(SCREEN.loadBest(s), {});
  assert.deepEqual(SCREEN.saveBest(2, 40, s), { best: 40, isNew: true });
  assert.deepEqual(SCREEN.saveBest(2, 30, s), { best: 40, isNew: false });
  assert.deepEqual(SCREEN.saveBest(5, 12, s), { best: 12, isNew: true });
  assert.deepEqual(SCREEN.loadBest(s), { 2: 40, 5: 12 });
  s.setItem(SCREEN.BEST_KEY, '{oops');
  assert.deepEqual(SCREEN.loadBest(s), {});
  s.setItem(SCREEN.BEST_KEY, JSON.stringify({ 2: -1, 9: 50, 3: 'x', 4: 7 }));
  assert.deepEqual(SCREEN.loadBest(s), { 4: 7 });
  const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.deepEqual(SCREEN.loadBest(throwing), {});
});

test('the screen is Hebrew, keyboard-reachable buttons, with a text clock and a live status', () => {
  let st = SCREEN.createState(3, true, { 3: 25 });
  let html = SCREEN.renderHtml(st);
  assert.match(html, /צייד התווים/);
  assert.match(html, /aria-pressed="true"[^>]*>ג׳/);
  assert.match(html, /השיא שלכם בכיתה ג׳: <bdi dir="ltr">25/);
  st = SCREEN.start(st, 11);
  html = SCREEN.renderHtml(st);
  const tiles = html.match(/<button type="button" class="jam-pad fh-tile/g) || [];
  assert.equal(tiles.length, FH.levelFor(3).tiles);
  assert.match(html, /role="timer"/);
  assert.match(html, /role="status" aria-live="polite"/);
  assert.match(html, /role="group" aria-label="לוח התווים"/);
  assert.match(html, /data-act="grade"[^>]*disabled/, 'no grade change mid-round');
  const text = ChildText.stripTeacherSections(html).replace(/<[^>]+>/g, ' ');
  for (const re of [/\bM[1-6]\b/, /\bBPM\b/i, /\bHz\b/i, /\b[A-G]\b/]) assert.doesNotMatch(text, re);
});

test('index.html mounts the game in the music games tab, and sw.js precaches both files', () => {
  const html = read('index.html');
  const panel = html.slice(html.indexOf('<section id="musicGames"'), html.indexOf('<!-- #591 music games end -->'));
  assert.match(panel, /<section class="card mm-game" id="fhCard" aria-label="[^"]+"><\/section>/);
  assert.match(html, /<script src="src\/lib\/music\/focusHunt\.js"><\/script><script src="src\/components\/FocusHuntScreen\.js"><\/script>/);
  const sw = read('sw.js');
  assert.match(sw, /'\.\/src\/lib\/music\/focusHunt\.js'/);
  assert.match(sw, /'\.\/src\/components\/FocusHuntScreen\.js'/);
});

// A tiny stand-in for the DOM: enough for mount() to draw, focus and take clicks.
function fakeCard() {
  const handlers = {};
  const nodes = {};
  const node = (sel) => {
    if (!nodes[sel]) nodes[sel] = { textContent: '', focused: 0, focus() { this.focused++; } };
    return nodes[sel];
  };
  const el = {
    innerHTML: '',
    addEventListener: (type, fn) => { handlers[type] = fn; },
    querySelector: (sel) => node(sel),
    contains: () => false,
    closest: () => panel,
  };
  const panel = { hidden: false };
  const button = (attrs, disabled) => ({ disabled: !!disabled, getAttribute: (k) => (k in attrs ? attrs[k] : null) });
  const click = (attrs, disabled) => handlers.click({ target: { closest: () => (attrs ? button(attrs, disabled) : null) } });
  return { el, panel, nodes, click };
}

function withBrowserGlobals(fn) {
  const store = new Map();
  const saved = { localStorage: globalThis.localStorage, setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval, MutationObserver: globalThis.MutationObserver, document: globalThis.document };
  const clock = { t: 1000, tick: null, cleared: 0, observer: null };
  const realNow = performance.now;
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };
  globalThis.setInterval = (f) => { clock.tick = f; return 7; };
  globalThis.clearInterval = () => { clock.cleared++; };
  globalThis.MutationObserver = function (cb) { clock.observer = cb; this.observe = () => {}; };
  globalThis.document = { activeElement: null };
  performance.now = () => clock.t;
  try { return fn(clock, store); } finally {
    performance.now = realNow;
    for (const k of Object.keys(saved)) {
      if (saved[k] === undefined) delete globalThis[k];
      else globalThis[k] = saved[k];
    }
  }
}

test('mount(): grade, music switch, a won round, a timed-out round and a hidden tab', () => {
  withBrowserGlobals((clock, store) => {
    const card = fakeCard();
    const h = SCREEN.mount(card.el);
    assert.match(card.el.innerHTML, /צייד התווים/);
    card.click(null);                                   // a click outside any button
    card.click({ 'data-act': 'grade', 'data-grade': '2' }, true);   // disabled: ignored
    assert.equal(h.state.grade, 1);
    card.click({ 'data-act': 'grade', 'data-grade': '2' });
    assert.equal(h.state.grade, 2);
    card.click({ 'data-act': 'music' });
    assert.equal(h.state.showMusic, false);
    assert.equal(store.get('mm.jam.showMusic.focusHunt'), '0');
    card.click({ 'data-act': 'music' });
    assert.equal(h.state.showMusic, true, 'music on again: the start plays the target note');

    // Round 1: one wrong tap, then every target.
    card.click({ 'data-act': 'start' });
    assert.equal(typeof clock.tick, 'function');
    const r = h.state.round;
    const wrong = r.tiles.findIndex((t) => t.he !== r.target);
    card.click({ 'data-act': 'tile', 'data-tile': String(wrong) });
    assert.equal(h.state.round.misses, 1);
    clock.t += 1500;
    clock.tick();
    assert.equal(card.nodes['[data-fh-clock]'].textContent, String(FH.secondsLeft(h.state.round)));
    for (const i of targetsOf(r)) card.click({ 'data-act': 'tile', 'data-tile': String(i) });
    assert.equal(h.state.round.status, 'won');
    assert.ok(clock.cleared >= 1, 'the clock stops');
    assert.equal(h.state.newBest, true);
    assert.equal(SCREEN.loadBest()[2], FH.score(h.state.round));

    // Round 2: let the clock run out; no new best with fewer points.
    card.click({ 'data-act': 'start' });
    clock.t += 60000;
    clock.tick();
    assert.equal(h.state.round.status, 'timeout');
    assert.equal(h.state.newBest, false);

    // Round 3: the tab is hidden mid-round, so the round is dropped.
    card.click({ 'data-act': 'start' });
    card.panel.hidden = true;
    clock.observer();
    assert.equal(h.state.round, null);
  });
});

test('the screen mounts itself when the page has #fhCard', () => {
  withBrowserGlobals(() => {
    const card = fakeCard();
    globalThis.document = { getElementById: (id) => (id === 'fhCard' ? card.el : null), activeElement: null };
    const file = require.resolve('../src/components/FocusHuntScreen.js');
    delete require.cache[file];
    try {
      require(file);
      assert.match(card.el.innerHTML, /צייד התווים/);
    } finally {
      delete require.cache[file];
    }
  });
});
