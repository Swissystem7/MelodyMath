// Grade א׳ beats in the song home: the beats of a question always add up to its
// answer, never say it, and leave the question itself as it was.
const test = require('node:test');
const assert = require('node:assert/strict');
const { itemsForGrade } = require('../src/lib/banks.js');
const { plan, twin, MAX_CELLS } = require('../src/lib/music/beatSteps.js');
const { spoken } = require('../src/components/BeatStepsPad.js');

const home = itemsForGrade('א');
const planned = home.map((it) => ({ it, spec: plan(it) })).filter((x) => x.spec);
const cellsOf = (spec) => spec.rows.flatMap((r) => r.cells);
const by = (prompt) => plan(home.find((it) => it.prompt.replace(/[−–]/g, '-') === prompt));

// What a pattern asks for: the sign that stands above the empty place.
const nextSign = (spec) => spec.rows[0].cells[spec.rows[spec.rows.length - 1].cells.length - 1].sign;

test('nearly every question of grade א׳ has beats', () => {
  assert.ok(planned.length >= 243, `${planned.length} of ${home.length}`);
  const own = /geometry|counting|number_line|patterns/; // "mark it on the line", naming a shape and the loops told in words are answered without beats
  const without = home.filter((it) => !plan(it)).map((it) => it.skill);
  assert.ok(without.filter((s) => !own.test(s)).length <= 1, without.join());
});

test('counting the beats gives the answer', () => {
  for (const { it, spec } of planned) {
    const cells = cellsOf(spec), tapped = cells.filter((c) => c.does), worth = (list) => list.reduce((n, c) => n + (c.ten ? 10 : 1), 0);
    const counted = { tapped: tapped.length, left: worth(cells.filter((c) => c.does !== 'mute')), all: worth(cells) }[spec.count];
    if (spec.count === 'land') assert.equal(tapped[tapped.length - 1].go, it.answer, it.prompt);
    else if (spec.count === 'sign') assert.equal(spec.choices.find((c) => c.code === it.answer).name, nextSign(spec), it.prompt);
    else if (spec.count === 'hole') assert.equal(tapped[tapped.length - 1].label, '?', it.prompt);
    else if (!(spec.count === 'tapped' && counted !== it.answer && counted * 10 === it.answer)) assert.equal(counted, it.answer, it.prompt);
    assert.equal(spec.value, it.answer, it.prompt);
    assert.ok(tapped.length > 0, `${it.prompt}: something to play`);
    assert.ok(spec.rows.every((r) => r.cells.length <= MAX_CELLS), it.prompt);
  }
});

test('two sides of an equals sign, or two rows compared, end where they should', () => {
  for (const { it, spec } of planned.filter((x) => x.spec.kind === 'same')) {
    const [a, b] = spec.rows.map((r) => r.cells.filter((c) => c.does !== 'mute').length);
    assert.equal(a, b, it.prompt);
  }
  for (const { it, spec } of planned.filter((x) => x.spec.kind === 'compare')) {
    assert.equal(spec.rows[0].cells.length - spec.rows[1].cells.length, it.answer, it.prompt);
  }
});

test('the beats do not give the answer away', () => {
  // Two kinds name a number in their spoken rule — a GIVEN, never the answer,
  // and each is pinned to its exact wording so no other number can slip in:
  // the clock counts up from 1 (the start of the count, in the instruction;
  // the hour itself is never said), and a jump restates its step size, which
  // the question itself gives (the landing point is never said). Checked
  // against the display, 2026-12-31: those are the only templates there are.
  const CLOCK_SAY = 'תּוֹפְפוּ מִ־1 עַד הַמַּחוֹג הַקָּצָר. מָה הַשָּׁעָה?';
  const jumpSay = (by) => (by === 1 ? 'כָּל תֹּף הוּא קְפִיצָה אַחַת. לְאָן הִגַּעְתֶּם?' : `כָּל תֹּף הוּא קְפִיצָה שֶׁל ${by}. לְאָן הִגַּעְתֶּם?`);
  for (const { it, spec } of planned) {
    if (spec.kind === 'clock') assert.equal(spec.say, CLOCK_SAY, it.prompt);
    else if (spec.kind === 'jump') {
      assert.equal(spec.say, jumpSay(spec.by), it.prompt);
      // The step size may coincide with the answer only when the question itself names it.
      const said = spec.say.match(/\d+/g) || [];
      if (!(it.prompt.match(/\d+/g) || []).includes(String(it.answer))) assert.ok(!said.includes(String(it.answer)), `${it.prompt}: ${spec.say}`);
    }
    else {
      const said = spec.say.match(/\d+/g) || [];
      assert.ok(said.every((n) => n === '10'), spec.say);
    }
    assert.ok(spec.say.split(/\s+/).length <= 9, `short enough for a child who is learning to read: ${spec.say}`);
    if (spec.count === 'hole') assert.ok(!cellsOf(spec).some((c) => c.label === String(it.answer)), it.prompt);
  }
});

test('the sum on paper, shown once it is solved, is the same exercise', () => {
  for (const { it, spec } of planned.filter((x) => x.spec.equation)) {
    assert.doesNotMatch(spec.equation, /[?☐]/, it.prompt);
    const [l, r] = spec.equation.replace(/[−–]/g, '-').split('=').map((side) => side.trim().split(/\s+/).reduce((n, t, i, all) => (/\d/.test(t) ? n + (all[i - 1] === '-' ? -t : +t) : n), 0));
    assert.equal(l, r, spec.equation);
    assert.ok(spec.equation.match(/\d+/g).includes(String(it.answer)), spec.equation);
  }
});

test('after a mistake a question of the same kind can come back with other numbers', () => {
  const pairs = home.map((it) => [it, twin(it, home)]).filter(([, other]) => other);
  assert.ok(pairs.length >= 164, String(pairs.length));
  for (const [it, other] of pairs) {
    assert.notEqual(other.id, it.id);
    assert.notEqual(other.prompt, it.prompt);
    assert.equal(other.level, it.level);
    assert.equal(plan(other).kind, plan(it).kind);
  }
});

test('a few questions, beat by beat', () => {
  const shape = (p) => { const s = by(p); assert.ok(s, p); return [s.kind, s.rows.map((r) => r.cells.map((c) => (({ mute: 'x', play: 'o', pick: '!' })[c.does] || '.')).join(''))]; };
  assert.deepEqual(shape('7 + 3 = ?'), ['together', ['.......ooo']]);
  assert.deepEqual(shape('7 - 3 = ?'), ['away', ['....xxx']]);
  assert.deepEqual(shape('10 = 6 + ☐'), ['fill', ['......oooo']]);
  assert.deepEqual(shape('3 + 4 = ☐ + 5'), ['same', ['.......', '.....oo']]);
  assert.deepEqual(shape('20 + 60 = ?'), ['together', ['..oooooo']]);
  assert.deepEqual(shape('29, ואז המספר הבא?'), ['roll', ['..', '.........o']]);
  assert.deepEqual(shape('ספירה דילוגית: 5, 10, 15, ?'), ['skip', ['......', '.ooooo']]);
  assert.deepEqual(shape('מטבע של 5 ₪ ומטבע של 2 ₪. כמה ₪ ביחד?'), ['coins', ['.....', 'oo']]);
  assert.deepEqual(shape('לנועה 6 בלונים ולתום 4 בלונים. בכמה יותר בלונים לנועה?'), ['compare', ['....!!', '....']]);
  assert.deepEqual(by('לנועה 6 בלונים ולתום 4 בלונים. בכמה יותר בלונים לנועה?').rows.map((r) => r.who), ['נועה', 'תום']);
});

test('only grade א׳ gets beats, and a question that was changed loses them rather than teach a wrong number', () => {
  const it = home.find((x) => x.prompt === '7 + 3 = ?');
  assert.equal(plan({ ...it, grade: 'ב' }), null);
  assert.equal(plan({ ...it, answer: 11 }), null);
  assert.equal(plan({ ...it, prompt: 'משהו אחר 7 3' }), null);
  assert.equal(plan(null), null);
});

test('a difference asked from the smaller number still gets its beats', () => {
  const spec = plan({ grade: 'א', prompt: 'מה ההפרש בין 3 ל־7?', answer: 4, level: 1 });
  assert.ok(spec, 'no beats for מה ההפרש בין 3 ל־7?');
  assert.equal(spec.kind, 'compare');
  assert.equal(spec.value, 4);
  assert.deepEqual(spec.rows.map((r) => r.cells.length), [7, 3]);
  assert.ok(by('מה ההפרש בין 13 ל־7?'), 'the bank question keeps its beats');
});

test('the question is said the way a person says it', () => {
  assert.equal(spoken('7 + 3 = ?'), '7 ועוד 3 שווה כמה');
  assert.equal(spoken('10 = 6 + ☐'), '10 שווה 6 ועוד כמה');
  assert.equal(spoken('9 − 4 = ?'), '9 פחות 4 שווה כמה');
});

test('one ten told in words, «עשרת אחת», has the same beats as «1 עשרת»', () => {
  const told = plan({ grade: 'א', prompt: 'בלוח המאה: עשרת אחת ו־8 יחידות — איזה מספר זה?', answer: 18 });
  assert.ok(told, 'no beats for עשרת אחת');
  assert.deepEqual(told.rows, plan({ grade: 'א', prompt: 'בלוח המאה: 1 עשרת ו־8 יחידות — איזה מספר זה?', answer: 18 }).rows);
});

test('questions with a picture reach the song home, and every beat of the picture is in it', () => {
  const { draw } = require('../src/lib/music/pictureSteps.js');
  const kinds = {};
  for (const { it, spec } of planned.filter((x) => x.spec.picture)) {
    kinds[spec.kind] = (kinds[spec.kind] || 0) + 1;
    const html = draw(spec), cells = cellsOf(spec);
    cells.forEach((_, i) => { assert.ok(html.includes(`data-i="${i}"`), `${it.prompt} ${i}`); });
    assert.ok(!html.includes(`data-i="${cells.length}"`), it.prompt);
    assert.doesNotMatch(html, /undefined|NaN/, it.prompt);
  }
  assert.deepEqual(kinds, { jump: 30, length: 7, clock: 6, chart: 15, pattern: 13 });
});

test('the number of beats is the number: a ten is a roll of ten, a jump of 2 is two beats', () => {
  const sounds = (p) => cellsOf(by(p)).filter((c) => !c.silent).reduce((n, c) => n + (c.hits || 1), 0);
  assert.equal(sounds('בלוח המאה: 2 עשרות ו־5 יחידות — איזה מספר נשמע?'), 25);
  assert.equal(sounds('29, ואז המספר הבא?'), 30);
  assert.equal(sounds('20 + 60 = ?'), 80);
  assert.equal(sounds('ספירה דילוגית: 2, 4, 6, 8, ?'), 4); // two jumps of 2
  assert.equal(sounds('עמדו על 3. קפצו 4 קדימה. איפה נעצרים?'), 4);
});

test('a bank hint that already says the answer is told apart from one that shows the way', () => {
  const { tells } = require('../src/lib/music/beatSteps.js'), { tip } = require('../src/components/BeatStepsPad.js');
  const item = (p) => itemsForGrade('א').find((it) => it.prompt === p);
  assert.equal(tells(item('29, ואז המספר הבא?')), true);
  assert.equal(tells(item('למחומש יש כמה צלעות?')), true);
  assert.equal(tells(item('6 + 5 = ?')), false);
  assert.equal(tip(item('6 + 5 = ?')), null);
  assert.equal(tip(item('29, ואז המספר הבא?')), 'תופפו, וספרו בקול כל נקישה.');
});

test('a pattern is read aloud and answered with its signs, never with the keypad code', () => {
  const pad = require('../src/components/BeatStepsPad');
  const bells = itemsForGrade('א').find((i) => i.id === 'א-counting-664');
  assert.equal(pad.spoken(bells.prompt), 'דגם צלילי וצורני: תוף, פעמון, תוף, פעמון, תוף — מה הבא בתור');
  assert.equal(pad.said(bells), '🔔');
  assert.equal(pad.said({ grade: 'א', prompt: '2 + 3 = ?', answer: 5 }), 5);
});

test('a chart plays and draws only the row that was asked about', () => {
  const picture = require('../src/lib/music/pictureSteps');
  const bananas = itemsForGrade('א').find((i) => i.id === 'א-data-346'), html = picture.draw(plan(bananas));
  assert.equal(html.split('🍌</i>').length - 1, bananas.answer);
});

test('ten steps on the number line are ten jumps', () => {
  const spec = plan(itemsForGrade('א').find((i) => i.id === 'א-number_line-684'));
  assert.equal(spec.rows[0].cells.length, 10);
});
