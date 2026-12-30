// Grade א׳ in the practice page: a first mistake asks to try again, never shows the answer.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { itemsForGrade } = require('../src/lib/banks.js');
globalThis.MM_BEAT_PLAN = require('../src/lib/music/beatSteps.js');
const second = require('../src/components/SecondTry.js');

const box = () => ({ className: '', textContent: '', classList: { remove() {} } });

test('one more try, and the report keeps the first answer', () => {
  const it = itemsForGrade('א')[0], input = { value: '9', focus() { this.focused = true; } }, say = box();
  assert.equal(second.again(it, false, input, say), true);
  assert.match(say.textContent, /^עוד לא\./);
  assert.equal(input.value, '');
  assert.equal(input.focused, true);
  assert.equal(second.again(it, false, { value: '8' }, box()), false);
  assert.deepEqual(second.first(it, true, '5'), { correct: false, given: '9' });
  assert.deepEqual(second.first(it, true, '5'), { correct: true, given: '5' });
});

test('a right answer goes on, and other grades stay as they were', () => {
  assert.equal(second.again(itemsForGrade('א')[0], true, {}, box()), false);
  assert.equal(second.again(itemsForGrade('ב')[0], false, {}, box()), false);
});

test('the way never holds the answer', () => {
  for (const it of itemsForGrade('א')) {
    const numbers = second.way(it).match(/\d+/g) || [], asked = it.prompt.match(/\d+/g) || [];
    assert.ok(second.way(it).length > 2, it.id);
    assert.ok(!numbers.includes(String(it.answer)) || asked.includes(String(it.answer)), `${it.id}: ${second.way(it)}`);
    if (!Number.isInteger(it.answer)) assert.ok(!second.way(it).split(/[^א-ת]+/).includes(it.answer), it.id);
  }
});

test('both checks of the practice page ask it first', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.equal(html.match(/MM_SECOND_TRY\.again\(/g).length, 2);
  assert.equal(html.match(/MM_SECOND_TRY\.first\(/g).length, 2);
});
