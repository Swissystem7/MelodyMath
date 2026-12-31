'use strict';
// A practice round that survives a reload (SongHome live sessions).
// The smoke test of 31.12.2026 found that the grade survived a reload
// but the live round did not: refresh mid-set, or a screen that went
// to sleep, sent the child back home with the song counter at zero.
// The round now saves itself into the same store the song home already
// keeps (mm-song-v1), a "ממשיכים מאיפה שעצרנו" card offers it on the
// home screen, and only a press resumes it. These tests lock the
// stored form: the round-trip, the score and the song, and the silent
// rejection of anything old, torn or foreign.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const home = require('../src/components/SongHome.js');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'components', 'SongHome.js'), 'utf8');

const NOW = 1_800_000_000_000;
const items = Array.from({ length: home.ROUND }, (_, i) => ({ id: `item-${i}`, skill: 'counting', level: (i % 3) + 1, prompt: `q${i}`, answer: i }));
const byId = Object.fromEntries(items.map((it) => [it.id, it]));
const round = (over) => ({ s: 'counting', key: 'א:counting', q: items, i: 2, notes: [3, null], val: '', miss: 0, first: '', lock: false, phrase: null, ...over });

test('a live round stores and restores to the same item, with its score and its song', () => {
  const live = home.liveFromRound(round(), 'א', NOW);
  assert.equal(live.skill, 'counting');
  assert.equal(live.i, 2, 'the item index inside the set');
  assert.equal(live.level, 3, 'the level of the item being resumed');
  const checked = home.cleanLive(live, NOW + 60_000);
  assert.ok(checked, 'a fresh snapshot validates');
  const back = home.roundFromLive(checked, byId);
  assert.deepEqual(back.q.map((it) => it.id), items.map((it) => it.id), 'the same eight items, in order');
  assert.equal(back.i, 2, 'restored to the same item');
  assert.deepEqual(back.notes, [3, null], 'the song so far: one note won, one rested');
  assert.equal(back.notes.filter((n) => n !== null).length, 1, 'the session score so far');
  assert.equal(back.phase, 'ask');
});

test('an answered question restores as answered, with the child\u2019s own answer kept', () => {
  const live = home.liveFromRound(round({ i: 4, notes: [3, null, 5, 1, 7], lock: true, first: '42' }), 'א', NOW);
  assert.equal(live.phase, 'done');
  const back = home.roundFromLive(home.cleanLive(live, NOW), byId);
  assert.equal(back.i, 4);
  assert.equal(back.given, '42');
  assert.equal(back.notes.filter((n) => n !== null).length, 4, 'score and song survive the answer too');
});

test('an expired session is ignored, silently', () => {
  const live = home.liveFromRound(round(), 'א', NOW);
  assert.equal(home.cleanLive(live, NOW + home.SESSION_TTL_MS + 1), null, 'past the twelve hours');
  assert.ok(home.cleanLive(live, NOW + home.SESSION_TTL_MS - 1000), 'inside the twelve hours it still counts');
});

test('a torn or foreign session is ignored, silently', () => {
  const live = home.liveFromRound(round(), 'א', NOW);
  const bad = [
    null, 'x', [], {}, { ...live, v: 2 }, { ...live, at: 'now' },
    { ...live, grade: 'ז' }, { ...live, skill: '' },
    { ...live, ids: live.ids.slice(0, 7) }, { ...live, ids: [1, 2, 3, 4, 5, 6, 7, 8] },
    { ...live, i: 8 }, { ...live, i: -1 }, { ...live, i: 1.5 },
    { ...live, phase: 'mid' }, { ...live, notes: [3] }, { ...live, notes: [3, null, 5] },
    { ...live, notes: [3, 'x'] }, { ...live, notes: [3, 42] }, { ...live, level: 7 },
  ];
  for (const raw of bad) assert.equal(home.cleanLive(raw, NOW), null, JSON.stringify(raw).slice(0, 60));
});

test('a round whose items moved in the bank is dropped, not resumed onto wrong questions', () => {
  const live = home.cleanLive(home.liveFromRound(round(), 'א', NOW), NOW);
  const partial = { ...byId };
  delete partial['item-5'];
  assert.equal(home.roundFromLive(live, partial), null);
});

test('the store keeps a valid live round and drops an expired or torn one', () => {
  const live = home.liveFromRound(round(), 'א', Date.now());
  assert.deepEqual(home.cleanStore({ live }).live, live);
  assert.equal(home.cleanStore({ live: { ...live, at: Date.now() - home.SESSION_TTL_MS - 1 } }).live, null);
  assert.equal(home.cleanStore({ live: { ...live, phase: 'mid' } }).live, null);
  assert.equal(home.cleanStore({}).live, null);
});

test('nothing resumes on its own: the restore runs only from the resume button', () => {
  const calls = [...src.matchAll(/restoreLive\(\)/g)].length;
  const wired = src.includes("$('#resumeGo').onclick = restoreLive;");
  assert.ok(wired, 'the resume button is wired to the restore');
  assert.equal(calls, 1, 'restoreLive is defined once and called nowhere else — no auto-resume on load');
  assert.match(src, /function paintResume\(\)/, 'the home screen only paints the offer card');
});

test('the diagnosis is not in this file: the rm flow keeps its own state', () => {
  assert.ok(!/rmReport|rmDiagnose|RM_DIAG/.test(src), 'SongHome never touches the diagnosis');
});

test('a resume lands on the first unanswered question, never back on the answer screen', () => {
  const ask = home.cleanLive(home.liveFromRound(round({ i: 2, notes: [3, null], lock: false }), 'א', NOW), NOW);
  assert.deepEqual(home.landingOf(ask), { index: 2, question: 3 }, 'an open question is landed on as itself');
  const done = home.cleanLive(home.liveFromRound(round({ i: 1, notes: [3, null], lock: true, first: '7' }), 'א', NOW), NOW);
  assert.equal(done.phase, 'done');
  assert.deepEqual(home.landingOf(done), { index: 2, question: 3 }, 'an answered question lands on the NEXT one');
  const lastDone = home.cleanLive(home.liveFromRound(round({ i: 7, notes: [1, 2, 3, 4, 5, 6, 7, 8], lock: true, first: '1' }), 'א', NOW), NOW);
  assert.equal(home.landingOf(lastDone), null, 'nothing left to land on');
  assert.equal(home.landingOf(null), null);
});
