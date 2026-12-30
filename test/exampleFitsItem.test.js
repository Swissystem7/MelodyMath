'use strict';
// The «עוד דוגמה עם מוזיקה» example under an exercise is shown only when its
// numbers are the exercise's own. An example told on other numbers (a shared
// template's 2 × 5 under a 10 × 9 exercise) is not shown at all; the item's
// own way, told on its own numbers, always is. Checked per grade, the way
// Aviran ordered the fix: ב׳ first, then ג׳, then ד׳.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const banks = require('../src/lib/banks');
const { ownWay } = require('../src/lib/ownWay');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const line = html.match(/^function musicWayHtml.*$/m)[0];
const render = new Function('mathHtml', 'MM_OWN_WAY', `${line}; return musicWayHtml;`)((t) => t, { ownWay });
const numbers = (s) => String(s).match(/\d+(?:\.\d+)?/g) || [];
const foreign = (it) => numbers(it.musicNote).some((n) => !numbers(it.prompt + ' ' + it.answer).includes(n));

for (const [grade, hiddenCount, shownCount] of [['ב', 55, 0], ['ג', 70, 0], ['ד', 20, 2]]) {
  test(`grade ${grade}: a foreign-number example is not shown, the item's own way is`, () => {
    const items = banks.itemsForGrade(grade);
    let hidden = 0;
    let shown = 0;
    for (const it of items) {
      const ow = ownWay(it);
      if (!ow || !it.musicNote) continue;
      const out = render(it);
      assert.ok(out.includes(ow.text), `${it.id}: the item's own way is rendered`);
      if (out.includes('way-more')) {
        shown += 1;
        assert.ok(!foreign(it), `${it.id}: a shown example must belong to the exercise`);
      } else if (foreign(it)) {
        hidden += 1;
      }
    }
    assert.equal(hidden, hiddenCount, `grade ${grade}: foreign examples hidden`);
    assert.equal(shown, shownCount, `grade ${grade}: fitting examples still shown`);
  });
}

test('a multiplication item shows its own way and no borrowed example', () => {
  const it = banks.itemsForGrade('ב').find((x) => x.prompt === '2 × 6 = ?');
  const out = render(it);
  assert.ok(out.includes(ownWay(it).text));
  assert.ok(!out.includes('way-more'));
  assert.ok(!out.includes('מוטיב של 2'));
});
