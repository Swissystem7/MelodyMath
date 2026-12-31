// The short version of the demo unit: one sentence a six-year-old can read, the
// beats of the same exercise, and the full version one tap away, unchanged.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Short = require('../pilot/js/short.js');
const U = require('../pilot/js/unit.js');
const { plan } = require('../src/lib/music/beatSteps.js');
const app = fs.readFileSync(path.join(__dirname, '../pilot/js/app.js'), 'utf8');

test('every sentence is short and has vowel signs', () => {
  for (const [name, text] of Object.entries(Short.SAY)) {
    if (name === 'barRead') continue; // heard, never shown
    const words = text.split(' ').filter((w) => /[א-ת]/.test(w));
    assert.ok(words.length <= 8, `${name}: ${words.length} words`);
    assert.match(text, /[\u05b0-\u05bc]/, name);
  }
});

test('every number exercise of the unit has beats, and they count to its answer', () => {
  assert.ok(Short.has(U.UNIT));
  for (const q of U.QUESTIONS.filter((x) => x.kind !== 'rhythm')) {
    const spec = plan(Short.itemOf(q.id, U.questionText(q), U.answerOf(q)));
    assert.ok(spec, `no beats for ${q.id}`);
    assert.equal(spec.value, U.answerOf(q), q.id);
  }
  assert.ok(plan(Short.itemOf('lesson', '3 + 2 = ?', 5)), 'the lesson has beats');
});

test('taking ten from tens is shown with drums of ten', () => {
  const spec = plan(Short.itemOf('q6', '20 − 10 = ?', 10));
  assert.deepEqual(spec.rows[0].cells.map((c) => [c.ten, c.does]), [[true, undefined], [true, 'mute']]);
  assert.equal(spec.say, Short.SAY.tens);
  assert.equal(plan({ grade: 'א', skill: 'addition', prompt: '20 − 10 = ?', answer: 10 }).rows[0].cells.length, 20, 'the song home keeps its beats');
});

test('the check is read with its exercises', () => {
  assert.match(Short.checkRead(Short.SAY.check, [{ q: '9 + 4 = ?' }]), /9/);
});

test('only the demo unit is short, and the choice of version is kept on the device', () => {
  assert.equal(Short.has({ id: 'line-1' }), false);
  assert.equal(Short.has(null), false);
  const saved = new Map();
  const storage = { getItem: (k) => (saved.has(k) ? saved.get(k) : null), setItem: (k, v) => saved.set(k, v), removeItem: (k) => saved.delete(k) };
  assert.equal(Short.readFull(storage), false);
  Short.saveFull(storage, true);
  assert.equal(Short.readFull(storage), true);
  Short.saveFull(storage, false);
  assert.equal(Short.readFull(storage), false);
  assert.equal(Short.readFull(null), false, 'a private window starts with the short version');
  assert.doesNotThrow(() => Short.saveFull(null, true));
});

test('the full version still shows all its words: the thinking step, what is heard, why, and the lesson', () => {
  const full = app.slice(app.indexOf('function viewExerciseFull()'), app.indexOf('function firstTryCount('));
  for (const part of ['thinkHtml(q)', 'exerciseMusicCard(q, ctx.stage, legacy)', 'renderFeedback(q, ctx)', 'whyHtml(q)', 'renderTapPad(q, ctx)', 'curriculumBadge(q)']) assert.ok(full.includes(part), part);
  const lesson = app.slice(app.indexOf('function viewLessonFull()'), app.indexOf('function checkIntro('));
  assert.ok(lesson.includes('L.lines.map') && lesson.includes('childSkillHtml(UNIT)'));
  assert.match(Short.toFull(), /data-act="full-text"/);
  assert.match(Short.toShort(), /data-act="short-text"/);
});

test('the beats of an exercise stay as the child left them when the page is drawn again', (t) => {
  const said = [], mounted = [];
  const part = () => ({ textContent: '', hidden: true, onclick: null });
  t.after(() => { for (const k of ['document', 'MM_BEAT_PLAN', 'MM_BEAT_STEPS', 'speakHebrew']) delete globalThis[k]; });
  assert.equal(Short.beatsFor({}), false, 'without the beats the full version is shown');
  globalThis.document = { createElement: () => { const parts = { '.bs-read': part(), '.bs-say': part() }; return { querySelector: (s) => parts[s] }; } };
  globalThis.MM_BEAT_PLAN = { plan };
  globalThis.MM_BEAT_STEPS = { mount: (box, item) => { mounted.push(item.id); }, spoken: (q) => q };
  globalThis.speakHebrew = (text) => said.push(text);
  const redraw = (spot = { boxes: [], appendChild(b) { this.boxes.push(b); } }) => ({ spot, querySelector: () => spot });
  const first = Short.itemOf('q1', '4 + 3 = ?', 7);
  assert.equal(Short.beatsFor(first), true);

  const one = redraw(), two = redraw();
  Short.mountPad(one, first);
  Short.mountPad(two, first); // a key was pressed
  assert.equal(two.spot.boxes[0], one.spot.boxes[0], 'the same strip');
  assert.deepEqual(mounted, ['pilot-q1']);
  assert.equal(two.spot.boxes[0].querySelector('.bs-read').hidden, false, 'reading aloud works with the music off too');

  const lesson = redraw();
  Short.mountPad(lesson, Short.itemOf('lesson', '3 + 2 = ?', 5), Short.SAY.lesson);
  assert.equal(lesson.spot.boxes[0].querySelector('.bs-say').textContent, Short.SAY.lesson);
  lesson.spot.boxes[0].querySelector('.bs-read').onclick();
  assert.deepEqual(said, [Short.SAY.lesson]);

  Short.mountPad({ querySelector: () => null }, first); // another screen
  const again = redraw();
  Short.mountPad(again, first);
  assert.notEqual(again.spot.boxes[0], one.spot.boxes[0], 'coming back starts the strip from the beginning');
  Short.drop();
});
