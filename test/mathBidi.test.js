const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { mathHtml, mathRuns, setMath } = require('../src/lib/mathBidi');
const sheets = require('../src/lib/worksheets');

const root = path.join(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const LTR = '<span class="math-ltr" dir="ltr">';

test('a bare expression is one isolated LTR run (issue #93: "40 + 40 = ?")', () => {
  assert.equal(mathHtml('40 + 40 = ?'), LTR + '40 + 40 = ?</span>');
  assert.equal(mathHtml('☐ = 20 + 70'), LTR + '☐ = 20 + 70</span>');
  assert.equal(mathHtml('4 = 10 − ☐'), LTR + '4 = 10 − ☐</span>');
  assert.equal(mathHtml('3 × 3 = ?'), LTR + '3 × 3 = ?</span>');
  assert.equal(mathHtml('3/4 + 1/4 = ?'), LTR + '3/4 + 1/4 = ?</span>');
  assert.equal(mathHtml('10 : 2 = ?'), LTR + '10 : 2 = ?</span>');
});

test('Hebrew lead-ins like למשל do not pull "= ?" into the LTR span', () => {
  assert.deepEqual(mathRuns('40 + 40 = ?'), ['40 + 40']);
  assert.equal(
    mathHtml('למשל 40 + 40 = ?'),
    'למשל ' + LTR + '40 + 40</span> = ?'
  );
});

test('Hebrew around an expression stays outside the LTR span', () => {
  assert.equal(mathHtml('4+4 עשרות. התשובה: 80'), LTR + '4+4</span> עשרות. התשובה: 80');
  assert.equal(mathHtml('חשבו במאונך: 47 + 25'), 'חשבו במאונך: ' + LTR + '47 + 25</span>');
  assert.equal(mathHtml('השעון מראה 3:00. מה השעה?'), 'השעון מראה ' + LTR + '3:00</span>. מה השעה?');
});

test('mathRuns returns [] for null or undefined input', () => {
  assert.deepEqual(mathRuns(null), []);
  assert.deepEqual(mathRuns(undefined), []);
});

test('Hebrew-only text, plain numbers and labelled sequences are left alone', () => {
  assert.equal(mathHtml('כמה תופים? 🥁🥁🥁🥁'), 'כמה תופים? 🥁🥁🥁🥁');
  assert.equal(mathHtml(80), '80');
  // "2: 50" is a label colon, not division: the sequence keeps reading right to left.
  assert.deepEqual(mathRuns('ספירה אחורה מ־50 בדילוגי 2: 50, 48, 46, ?'), []);
  assert.equal(mathHtml(null), '');
});

test('mathHtml escapes HTML inside and outside the math runs', () => {
  assert.equal(mathHtml('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
  assert.equal(mathHtml('3 < 5 & "x"'), LTR + '3 &lt; 5</span> &amp; &quot;x&quot;');
});

test('setMath writes the wrapped HTML into an element', () => {
  const el = { innerHTML: '' };
  setMath(el, '40 + 40 = ?');
  assert.equal(el.innerHTML, LTR + '40 + 40 = ?</span>');
  assert.doesNotThrow(() => setMath(null, 'x'));
});

test('every prompt renderer in index.html goes through setMath, not textContent', () => {
  for (const id of ['prompt', 'rmPrompt', 'rmPlanPrompt', 'classPrompt', 'beatPrompt']) {
    assert.ok(indexHtml.includes("setMath($('" + id + "'),"), id + ' is not rendered with setMath');
  }
  assert.doesNotMatch(indexHtml, /textContent=(current|q|it)\.prompt/);
  assert.doesNotMatch(indexHtml, /\$\{(current|q|it)\.(hint|answer)\}/);
  assert.doesNotMatch(indexHtml, /\+(beatCurrent|classCurrent)\.(hint|answer)\b/);
  const bidiAt = indexHtml.indexOf('<script src="src/lib/mathBidi.js"></script>');
  assert.ok(bidiAt > -1 && bidiAt < indexHtml.indexOf('<script src="src/lib/worksheets.js">'), 'mathBidi.js must load before worksheets.js');
  assert.match(indexHtml, /\.math-ltr\{direction:ltr;unicode-bidi:isolate/);
});

test('answer inputs and choice buttons are LTR', () => {
  for (const id of ['answer', 'rmAnswer', 'rmPlanAnswer']) {
    assert.match(indexHtml, new RegExp('<input id="' + id + '" dir="ltr"'));
  }
  assert.equal((indexHtml.match(/b\.className='choice';\s*b\.dir='ltr';/g) || []).length, 2);
});

test('a division with remainder is read "3 שארית 2": each number LTR, the Hebrew word between them', () => {
  const REST = LTR + '3</span> שארית ' + LTR + '2</span>';
  assert.deepEqual(mathRuns('3 שארית 2'), ['3 שארית 2']);
  assert.equal(mathHtml('3 שארית 2'), REST);
  assert.equal(mathHtml('14 : 4 = 3 שארית 2'), LTR + '14 : 4 = 3</span> שארית ' + LTR + '2</span>');
  // The word is an operator only between two operands: plain Hebrew prose that
  // happens to use it stays RTL.
  assert.deepEqual(mathRuns('מה השארית של החלוקה?'), []);
  assert.deepEqual(mathRuns('נשארה שארית'), []);
  const sentence = mathHtml('14 פְעָמוֹת בתיבות של 4: התשובה היא 3 שארית 2.');
  assert.ok(sentence.includes(REST), sentence);
});

test('printed worksheets and the answer key keep expressions LTR', () => {
  const sheet = sheets.buildWorksheet({ pack: 'grade', grade: 'ב', count: 24, seed: 3, withAnswers: true });
  sheet.items.unshift({ skill: 'addition', he: 'חיבור', prompt: '40 + 40 = ?', answer: 80, hint: '4+4 עשרות' });
  const html = sheets.renderWorksheetHtml(sheet);
  assert.ok(html.includes('<p class="prompt">' + LTR + '40 + 40 = ?</span></p>'));
  assert.ok(html.includes('(' + LTR + '4+4</span> עשרות)'));
});

test('the offline cache lists mathBidi.js', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.ok(sw.includes("'./src/lib/mathBidi.js'"));
});

test('index.html names its icon so Chrome does not log a favicon.ico 404', () => {
  assert.match(indexHtml, /<link rel="icon" href="icons\/icon\.svg"/);
});

test('a mixed number keeps its own fraction: «1 ו־3/4 + 1/2» is read right to left, piece by piece', () => {
  assert.equal(mathHtml('1 ו־3/4 + 1/2 = ?'), '1 ו־' + LTR + '3/4</span> + ' + LTR + '1/2</span> = ?');
  assert.equal(mathHtml('3 ו־3/4 : 3 = ?'), '3 ו־' + LTR + '3/4</span> : ' + LTR + '3</span> = ?');
  assert.equal(mathHtml('ועוד 3/4 + 1/2'), 'ועוד ' + LTR + '3/4 + 1/2</span>');
});

test('a bracket opened by the Hebrew before the run is closed by the Hebrew after it', () => {
  assert.equal(mathHtml('(כתבו כמו 3 שארית 2)'), '(כתבו כמו ' + LTR + '3</span> שארית ' + LTR + '2</span>)');
  assert.equal(mathHtml('(100 + 20) × 50'), '<span class="math-ltr" dir="ltr">(100 + 20) × 50</span>');
  assert.equal(mathHtml('2 × (3 + 4)'), '<span class="math-ltr" dir="ltr">2 × (3 + 4)</span>');
});
