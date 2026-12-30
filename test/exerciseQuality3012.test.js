// Fourteen exercises that taught a wrong idea, refused a right answer, sat on
// the wrong level or read badly (quality review, 30.12.2026). One test per fault.
// Every answer is worked out here, not copied from the bank.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const banks = require('../src/lib/banks');
const A = require('../src/lib/adaptive');
const V = require('../src/lib/exercises/variety');

const all = banks.allItems();
const by = (id) => { const it = all.find((x) => x.id === id); assert.ok(it, id); return it; };
const ok = (it, given) => A.isCorrect(given, it.answer, it);

const dir = path.join(__dirname, '../src/lib/music');
const mods = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => {
  try { return require(path.join(dir, f)); } catch { return null; }
}).filter((m) => m && typeof m.specForItem === 'function');
const specOf = (it) => {
  for (const m of mods) { let s = null; try { s = m.specForItem(it); } catch { s = null; } if (s) return s; }
  return null;
};

test('P0: ד-fractions 1212, 1215, 1370 ask for the improper fraction, not for a count', () => {
  [['ד-fractions-1212', 1, 1, 4], ['ד-fractions-1215', 2, 1, 2], ['ד-fractions-1370', 2, 3, 4]].forEach(([id, whole, n, d]) => {
    const it = by(id);
    assert.equal(it.prompt, `המירו את המספר המעורב לשבר מדומה: ${whole} ו־${n}/${d}`);
    assert.equal(it.answer, `${whole * d + n}/${d}`);
    assert.ok(ok(it, it.answer));
    assert.ok(!ok(it, `${whole} ו־${n}/${d}`), 'the mixed number itself is the question');
    const s = specOf(it);
    assert.ok(s, 'still heard: ' + id);
    assert.equal(s.answer, it.answer);
    assert.deepEqual(s.notes[0].unit, { n: 1, d }, 'counted in the units of the fraction part');
  });
});

test('P0: no exercise asks «how many» of a unit and then wants a fraction', () => {
  const units = /כמה (?:חצאים|שלישים|רבעים|חמישיות|שישיות|שמיניות|עשיריות)[^.?]* יש/;
  const bad = all.filter((it) => units.test(it.prompt) && /\//.test(String(it.answer)));
  assert.deepEqual(bad.map((it) => it.id), []);
});

test('P0: ה-fractions-433 «reduce fully» takes 3/4 only, not a fraction that can still be reduced', () => {
  const it = by('ה-fractions-433');
  assert.equal(it.prompt, 'צמצמו עד הסוף: 6/8');
  assert.ok(ok(it, '3/4'));
  assert.ok(ok(it, ' 3 / 4 '));
  ['6/8', '12/16', '9/12', '30/40'].forEach((g) => assert.ok(!ok(it, g), g + ' can still be reduced'));
  assert.ok(!ok(it, '2/3'));
  assert.match(A.notReducedHint('6/8', it), /^6\/8 שווה בערכו, אבל עדיין אפשר לצמצם/);
  assert.equal(A.notReducedHint('2/3', it), '', 'a wrong value is another mistake');
  assert.equal(A.notReducedHint('3/4', it), '');
});

test('P0: the strict check follows the question into a topic round, and stays off everywhere else', () => {
  const it = by('ה-fractions-433');
  const varied = V.generateVariant(Object.assign({}, it, { topicId: 'mm-cur-41' }), 2, { seed: 3, rounds: 6 });
  assert.equal(A.isCorrect('6/8', varied.answer, varied), !A.asksLowestTerms(varied));
  assert.deepEqual(all.filter(A.asksLowestTerms).map((x) => x.id), ['ה-fractions-433']);
  // an equal fraction still counts wherever reducing is not the question
  const fractions = all.filter((x) => /^\d+\/\d+$/.test(String(x.answer)) && x !== it);
  assert.ok(fractions.length > 60);
  fractions.forEach((x) => {
    const [n, d] = x.answer.split('/').map(Number);
    assert.ok(ok(x, `${n * 2}/${d * 2}`), x.id + ' ' + x.prompt);
  });
  assert.ok(A.asksLowestTerms({ prompt: 'מה התוצאה המצומצמת?' }));
  assert.ok(!A.asksLowestTerms({ prompt: '2/3 × 3/4 = ?', hint: '6/12 ואז מצמצמים' }));
  assert.ok(!A.asksLowestTerms(null));
});

test('P0: the page hands the exercise itself to the check, and tells an unreduced answer apart', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert.match(html, /function answerOk\(it,given\)\{[^\n]*isCorrect\(given,it\.answer,it\)/);
  assert.match(html, /function answerHint\([^\n]*notReducedHint\(given,it\)/);
});

test('P0: ו-geometry-1148 says that the circles touch the sides, so only 14 fits', () => {
  const it = by('ו-geometry-1148');
  assert.match(it.prompt, /בתוך ריבוע, שניים בכל שורה, ומשיקים לצלעותיו/);
  assert.equal(it.answer, 2 * 2 * 3.5);
  assert.ok(!ok(it, '16'));
  assert.equal(specOf(it).value, 14, 'still heard');
});

test('P0: ו-data-1194 speaks of one whole and its sectors, so only a pie fits', () => {
  const it = by('ו-data-1194');
  assert.match(it.prompt, /כשלם אחד/);
  assert.match(it.prompt, /כגזרה/);
  assert.ok(ok(it, 'עוגה'));
  assert.ok(!ok(it, 'עמודות'));
  assert.equal(specOf(it).kind, 'wholeParts', 'still heard');
});

test('P1: levels match what the exercise takes', () => {
  assert.equal(by('ב-measurement-817').level, 1, '10 − 3');
  assert.equal(by('ב-measurement-815').level, 2, '4 × 4');
  const pair = [by('א-geometry-307'), by('א-geometry-308')];
  assert.deepEqual(pair.map((it) => it.level), [2, 2], 'one piece of knowledge: only 90° is a right angle');
  assert.equal(pair[0].hint, pair[1].hint);
});

test('P2: the Hebrew of four exercises, with the same answers and sounds', () => {
  [
    ['א-counting-656', 'בלוח המאה: עשרת אחת ו־8 יחידות — איזה מספר זה?', 10 + 8],
    ['ב-data-363', 'כל ⭐ מייצג 5 ילדים. כמה ילדים יותר בחרו בים מאשר בהרים?', 25 - 15],
    ['ב-measurement-401', 'שיר שאורכו חצי שעה ועוד שיר שאורכו חצי שעה. כמה דקות בסך הכול?', 30 + 30],
    ['ג-word_problems-1364', 'לדני היו 40 ש״ח. הוא קנה 3 מיתרים במחיר 5 ש״ח לכל מיתר. כמה נשאר?', 40 - 3 * 5],
  ].forEach(([id, prompt, answer]) => {
    const it = by(id);
    assert.equal(it.prompt, prompt);
    assert.equal(it.answer, answer);
    assert.ok(specOf(it), 'still heard: ' + id);
  });
  // the old hint said the first number of the story is not the first of the sum; now it is
  assert.doesNotMatch(by('ג-word_problems-1364').hint, /לא הראשון/);
});
