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
    assert.ok(b.tiles >= a.tiles, 'tiles grow at ' + g);
    assert.ok(b.seconds <= a.seconds, 'time shrinks at ' + g);
    assert.ok(b.targets >= a.targets, 'targets grow at ' + g);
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
      r.tiles.forEach((t) => assert.ok(FH.NOTES.some((n) => n.he === t.he), t.he));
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
      r.tiles.forEach((t) => { if (t.he === r.target) return; if (set.includes(t.he)) alike++; else other++; });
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
  [/\bM[1-6]\b/, /\bBPM\b/i, /\bHz\b/i, /\b[A-G]\b/].forEach((re) => assert.doesNotMatch(text, re));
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
