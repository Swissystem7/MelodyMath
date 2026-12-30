'use strict';
// The way to an answer is told on the numbers of the question itself, for every
// exercise that had a way on other numbers or no written way at all.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const banks = require('../src/lib/banks');
const { ownWay } = require('../src/lib/ownWay');

const root = path.join(__dirname, '..');
const items = banks.GRADES.flatMap((g) => banks.itemsForGrade(g));
const numbers = (s) => String(s).match(/\d+/g) || [];
const ways = items.map((it) => [it, ownWay(it)]).filter(([, w]) => w);
const textOf = (prompt) => ownWay(items.find((it) => it.prompt === prompt)).text;

test('every exercise has a written way, except the three that are asked without any help', () => {
  const none = items.filter((it) => !it.musicNote && !ownWay(it));
  assert.ok(none.every((it) => it.noMusic));
  assert.equal(none.length, 3);
  assert.equal(items.filter((it) => !it.musicNote && ownWay(it)).length, 151);
});

test('no exercise is left with a multiplication or division way on other numbers', () => {
  const fixed = items.filter((it) => /^(?:מוטיב של|כמה משפטים של|תוף אחד מכה|חלקו) \d/.test(it.musicNote || ''));
  const other = fixed.filter((it) => !numbers(it.musicNote).every((n) => numbers(it.prompt + ' ' + it.answer).includes(n)));
  assert.equal(other.length, 133);
  assert.deepEqual(other.filter((it) => !ownWay(it)).map((it) => it.id), []);
});

test('a way never says the answer', () => {
  const says = ways.filter(([it, w]) => numbers(it.answer).some((n) => numbers(w.text).includes(n) && !numbers(it.prompt).includes(n)));
  // A fraction's bottom number is the ruler the child counts on; the count itself stays open.
  const open = says.filter(([it, w]) => !(/^\d+\/\d+$/.test(it.answer) && !w.text.includes(it.answer) && !numbers(w.text).includes(it.answer.split('/')[0])));
  assert.deepEqual(open.map(([it, w]) => it.prompt + ' | ' + w.text), []);
});

test('what a way says is true', () => {
  let checked = 0;
  const same = (a, b, text) => { checked += 1; assert.equal(a, b, text); };
  ways.forEach(([it, { text }]) => {
    const size = +(text.match(/(\d+) (?:\S+) בכל (?:קבוצה|תיבה|שורה)\./) || text.match(/מנגנים קבוצה של (\d+)/) || [])[1];
    let m = text.match(/קודם ([45]) \S+, שהן (\d+)/);
    if (m) same(+m[2], m[1] * size, text);
    m = text.match(/10 \S+ כאלה הן (\d+)/);
    if (m) same(+m[1], 10 * size, text);
    m = text.match(/^חמש קבוצות של (\d+) הן (\d+)/);
    if (m) same(+m[2], 5 * m[1], text);
    m = text.match(/(\d+), (\d+)…/); // two first steps of a count
    if (m && it.skill !== 'addition' && !/^עומדים/.test(text)) same(+m[2], 2 * m[1], text);
    m = text.match(/קלים ומחברים: (.+)\.$/);
    if (m) {
      const parts = m[1].split(' ועוד ').map((p) => p.split(/ [×:] /).map(Number));
      const by = parts[0][1];
      parts.forEach(([n, b]) => { same(b, by, text); if (/:/.test(m[1])) same(n % by, 0, text); });
      const total = parts.reduce((sum, [n]) => sum + n, 0);
      same(String(/:/.test(m[1]) ? total / by : total * by), String(it.answer), text);
    }
    m = text.match(/ל־(\d+) תקתוקים.*?(\d+)\/(\d+) הם (\d+) תקתוקים, ו־(\d+)\/(\d+) הם (\d+)\. (מחברים|מורידים)/);
    if (m) {
      const [ticks, n1, d1, a, n2, d2, b] = m.slice(1, 8).map(Number), [up, down] = it.answer.split('/').map(Number);
      same(a * d1, n1 * ticks, text);
      same(b * d2, n2 * ticks, text);
      same((m[8] === 'מחברים' ? a + b : a - b) * down, up * ticks, text);
    }
  });
  assert.ok(checked > 150, String(checked));
});

test('the numbers are the question’s own', () => {
  assert.match(textOf('2 תיבות, בכל אחת 4 פְעָמוֹת. כמה בסך הכול?'), /^2 תיבות, 4 פְעָמוֹת בכל תיבה/);
  assert.match(textOf('6 × 7 = ?'), /קודם 5 קבוצות, שהן 35\. ואז עוד קבוצה אחת של 7/);
  assert.match(textOf('מטרונום על 40, ואז על 200. פי כמה הוא מהיר יותר?'), /כמה פעמים 40 נכנס ב־200/);
});

test('large written sums, five order-of-operations questions and «פי כמה» between pitches have a way without music', () => {
  const quiet = ways.filter(([, w]) => !w.music).map(([it]) => it);
  assert.equal(quiet.filter((it) => it.grade === 'ד').length, 18);
  assert.equal(quiet.filter((it) => /הרץ|Hz/.test(it.prompt)).length, quiet.length - 18);
});

test('the nine order-of-operations questions no longer share one way on 2, 3 and three times', () => {
  const nine = items.filter((it) => /^A = 2 /.test(it.musicNote || ''));
  assert.equal(nine.length, 9);
  nine.forEach((it) => {
    const { text } = ownWay(it);
    assert.ok(!numbers(text).includes(String(it.answer)), `${it.prompt}: the way says the answer`);
  });
  assert.match(textOf('(2 + 3) × 4 = ?'), /4 פעמים/);
  assert.match(textOf('2 + 3 × 4 = ?'), /^קודם הכפל/);
});

test('adding zero gets a whole way, not a counting tail that stops mid-sentence', () => {
  // The bank has no such question today, so the prompts are written here.
  ['5 + 0 = ?', '0 + 5 = ?', '0 + 9 = ?'].forEach((prompt) => {
    const { text } = ownWay({ prompt, answer: String(Math.max(...numbers(prompt).map(Number))) });
    assert.match(text, /אפס/, prompt);
    assert.match(text, /[.?]$/, prompt);
    assert.doesNotMatch(text, /עוד 0/, prompt);
  });
});

test('the bank stays as it was: the example stays in the bank, and is shown only when its numbers are the exercise’s', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const line = html.match(/^function musicWayHtml.*$/m)[0];
  const render = new Function('mathHtml', 'MM_OWN_WAY', `${line}; return musicWayHtml;`)((t) => t, { ownWay });
  const numbers = (s) => String(s).match(/\d+(?:\.\d+)?/g) || [];
  items.filter((it) => it.musicNote).forEach((it) => {
    const fits = numbers(it.musicNote).every((n) => numbers(it.prompt + ' ' + it.answer).includes(n));
    if (!ownWay(it) || fits) assert.ok(render(it).includes(it.musicNote), it.id);
    else assert.ok(!render(it).includes(it.musicNote), it.id);
  });
  const it = items.find((x) => x.prompt === '6 × 7 = ?');
  assert.match(render(it), /^<b>🎵 דרך מוזיקלית:<\/b> 6 קבוצות/);
  assert.ok(!render(it).includes('way-more'));
  assert.match(render(items.find((x) => /237 × 4/.test(x.prompt))), /^<b>💡 דרך לפתור:<\/b> /);
  assert.equal(render({ prompt: '1' }), '');
  assert.ok(html.indexOf('src="src/lib/ownWay.js"') > 0);
  assert.ok(fs.readFileSync(path.join(root, 'sw.js'), 'utf8').includes("'./src/lib/ownWay.js'"));
});
