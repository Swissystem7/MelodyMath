const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const banks = require('../src/lib/banks');
const { eligibleExercises } = require('../src/lib/adaptive');

test('grade א ships exactly 8 count-on items whose answer is from + steps (#462)', () => {
  const items = banks.allItems().filter((it) => it.g1?.kind === 'countOn');
  assert.equal(items.length, 8);
  items.forEach((it) => {
    assert.equal(banks.isShippable(it), true, it.id);
    assert.equal(it.answer, it.g1.from + it.g1.steps, it.id);
  });
});

test('grade א has 8 approximate number-line items with tolerance 4 (#466)', () => {
  const approx = banks.allItems().filter((it) => it.tolerance === 4);
  assert.deepEqual(approx.map((it) => it.answer), [17, 23, 37, 48, 62, 71, 86, 94]);
  approx.forEach((it) => {
    assert.equal(banks.isShippable(it), true, it.id);
    assert.equal(it.grade, 'א');
    assert.equal(it.standard, banks.ST.NUMBER_LINE_APPROX);
    assert.equal(it.level, 2);
    assert.equal(it.widget, 'numberLine');
    assert.equal(it.line.mark, undefined, it.id + ' must not mark the answer');
  });
  assert.equal(banks.diagnosticItems('א').length, 18); // 16 + 2 for the patterns skill (#1195)
});

test('every shipped item is tagged with grade, strand and a specific standard', () => {
  const all = banks.allItems();
  assert.ok(all.length >= 80, 'bank too thin: ' + all.length);
  all.forEach((it) => {
    assert.equal(banks.isShippable(it), true, it.id + ' not shippable');
    assert.ok(banks.GRADES.includes(it.grade), it.id + ' bad grade');
    assert.ok(it.strand && it.strand.length > 2, it.id + ' missing strand');
    assert.ok(it.standard && it.standard.length > 6, it.id + ' missing standard');
    assert.match(it.id, new RegExp('^' + it.grade + '-' + it.skill + '-'));
  });
});

test('banks are split per grade — not one א–ד dump', () => {
  banks.GRADES.forEach((g) => {
    const items = banks.itemsForGrade(g);
    assert.ok(items.length >= 8, 'grade ' + g + ' empty');
    assert.ok(items.every((it) => it.grade === g));
    const skills = banks.skillsForGrade(g);
    assert.ok(skills.length >= 1);
    skills.forEach((sk) => {
      assert.ok(banks.rowsOf(sk, g).length >= 4, g + ' ' + sk);
    });
  });
  // Wave 2 added the strands the Ministry curriculum requires for כיתה א׳ and
  // that the app previously had nothing of: word problems, measurement,
  // geometry and data. The old four are still there and still first.
  assert.deepEqual(banks.skillsForGrade('א'), [
    'counting', 'addition', 'subtraction', 'number_line',
    'word_problems', 'measurement', 'geometry', 'data', 'patterns',
  ]);
  assert.ok(banks.skillsForGrade('ב').includes('division'));
  assert.ok(!banks.skillsForGrade('א').includes('multiplication'));
  assert.ok(!banks.skillsForGrade('ב').includes('basic_fractions'));
  assert.deepEqual(banks.skillsForGrade('ד'), ['basic_fractions', 'geometry', 'measurement', 'patterns', 'place_value', 'addition', 'subtraction', 'multiplication', 'division', 'fractions', 'data']); // expanded so the diagnostic reaches every skill the grade teaches
});

test('an untagged stub does not ship', () => {
  assert.equal(banks.isShippable({ prompt: '1+1', answer: 2, skill: 'addition' }), false);
  assert.equal(banks.isShippable({
    grade: 'א', skill: 'addition', strand: 'מספרים ופעולות',
    standard: 'פירוקי 10', prompt: '1+1', answer: 2,
  }), true);
});

test('grade-א counting reaches 100, goes backwards, skip-counts, and groups to 10', () => {
  const prompts = banks.rowsOf('counting', 'א').map((x) => x.prompt).join('\n');
  assert.match(prompts, /99, ואז המספר הבא/);
  assert.equal(banks.rowsOf('counting', 'א').find((x) => /99, ואז/.test(x.prompt)).answer, 100);
  assert.match(prompts, /ספירה אחורה/);
  assert.match(prompts, /50, 52, 54/);
  assert.match(prompts, /50, 48, 46/);
  assert.match(prompts, /5, 10, 15/);
  assert.match(prompts, /קבוצות של 10/);
  assert.ok(banks.rowsOf('counting', 'א').some((x) => x.standard.indexOf('דילוגים של 2') !== -1));
});

test('addition and subtraction include decompositions, left-hand =, extra addends, and whole tens', () => {
  const add = banks.rowsOf('addition');
  const sub = banks.rowsOf('subtraction');
  assert.ok(add.some((x) => x.prompt === '6 + 4 = ?' && x.answer === 10 && x.standard.indexOf('פירוק') !== -1));
  assert.ok(add.some((x) => /10 = 6 \+ ☐/.test(x.prompt) && x.answer === 4));
  assert.ok(add.some((x) => /2 \+ 3 \+ 4/.test(x.prompt) && x.answer === 9));
  assert.ok(add.some((x) => x.prompt === '20 + 60 = ?' && x.answer === 80));
  assert.ok(sub.some((x) => /4 = 6 − ☐/.test(x.prompt) && x.answer === 2));
  assert.ok(sub.some((x) => /80 − 20/.test(x.prompt) && x.answer === 60));
});

test('grade-ב multiplication is only 2/4/5/10; 3/6/7/8/9 live in grade ג', () => {
  banks.rowsOf('multiplication', 'ב').forEach((it) => {
    assert.ok([2, 4, 5, 10].includes(it.table), it.prompt);
  });
  const g3 = banks.rowsOf('multiplication', 'ג');
  assert.ok(g3.some((x) => x.prompt === '7 × 8 = ?' && x.answer === 56 && x.table === 7));
  // The #463 chant items revisit 2/4/5/10 on the beat; everything else is 3/6/7/8/9.
  assert.ok(g3.filter((x) => !(x.g3 && x.g3.kind === 'chant')).every((x) => [3, 6, 7, 8, 9].includes(x.table)));
});

test('grade ג has 8 skip-counting chant items on tables 2/4/5/10 (#463)', () => {
  const chant = banks.itemsForGrade('ג').filter((x) => x.g3 && x.g3.kind === 'chant');
  assert.equal(chant.length, 8);
  chant.forEach((x) => {
    assert.ok([2, 4, 5, 10].includes(x.g3.table), x.id);
    assert.equal(x.answer, x.g3.table * x.g3.pauseAt, x.id);
  });
});

test('division ships partitive and quotative items on the same numbers', () => {
  const div = banks.rowsOf('division', 'ב');
  assert.ok(div.some((x) => x.meaning === 'partitive'));
  assert.ok(div.some((x) => x.meaning === 'quotative'));
  assert.ok(div.some((x) => /ל־2 ילדים/.test(x.prompt)));
  assert.ok(div.some((x) => /בכל צלחת|בכל תיבה|בכל קבוצה|בכל שורה/.test(x.prompt)));
  assert.ok(div.every((x) => [2, 4, 5, 10].includes(x.table)));
});

test('fractions are 1/2 1/4 1/8 against a 4/4 bar — not “half of 8 = 4”', () => {
  const rows = banks.rowsOf('basic_fractions');
  assert.ok(rows.length >= 12);
  rows.forEach((it) => {
    assert.equal(it.grade, 'ד');
    assert.equal(it.strand, 'שברים');
    assert.match(it.standard, /4\/4/);
    assert.doesNotMatch(it.prompt, /חצי מתוך \d+/);
    assert.doesNotMatch(it.prompt, /רבע מתוך \d+/);
  });
  assert.ok(rows.some((x) => x.answer === '1/2'));
  assert.ok(rows.some((x) => x.answer === '1/4'));
  assert.ok(rows.some((x) => x.answer === '1/8'));
  assert.ok(rows.every((x) => x.widget === 'bar44'));
});

test('number-line items exist and carry a line widget', () => {
  const rows = banks.rowsOf('number_line', 'א');
  assert.ok(rows.length >= 12);
  rows.forEach((it) => {
    assert.equal(it.widget, 'numberLine');
    assert.ok(it.line && it.line.max > it.line.min);
  });
  assert.ok(rows.some((x) => x.line && x.line.max === 100));
});

test('each grade-skill still has items at levels 1, 2 and 3', () => {
  const cov = banks.coverageByGrade();
  banks.GRADES.forEach((g) => {
    Object.keys(cov[g]).forEach((skill) => {
      const row = cov[g][skill];
      assert.ok(row.total >= 8, g + ' ' + skill + ' too thin');
      assert.ok(row.byLevel[1] >= 2, g + ' ' + skill + ' L1');
      assert.ok(row.byLevel[2] >= 2, g + ' ' + skill + ' L2');
      assert.ok(row.byLevel[3] >= 2, g + ' ' + skill + ' L3');
    });
  });
});

test('rows still carry id and level so adaptive selection can run', () => {
  const add = banks.rowsOf('addition', 'א');
  add.forEach((it) => {
    assert.match(it.id, /^א-addition-\d+$/);
    assert.ok(it.level >= 1 && it.level <= 3);
    assert.equal(it.he, 'חיבור');
  });
  const L2 = banks.itemsAtLevel('addition', 2, 'א');
  assert.ok(L2.length >= 2);
  assert.ok(L2.every((x) => x.level === 2));
});

test('eligibleExercises can pace a curriculum skill by level', () => {
  const bank = banks.rowsOf('addition', 'א');
  const pool = eligibleExercises(bank, [], null, 1);
  assert.ok(pool.length);
  assert.ok(pool.every((x) => x.level === 1));
  const afterTwoRight = eligibleExercises(
    bank,
    [{ id: pool[0].id, correct: true }, { id: pool[0].id, correct: true }],
    pool[0].id,
    1
  );
  assert.ok(afterTwoRight.every((x) => x.level === 2));
});

test('grade-א diagnostic keeps the five-drum hear cue', () => {
  const d = banks.diagnosticItems('א');
  assert.ok(d.length >= 8);
  assert.equal(d[0].skill, 'counting');
  assert.equal(d[0].prompt.indexOf('🥁🥁🥁🥁🥁') !== -1, true);
  assert.deepEqual(d[0].hear, [5]);
  const plus = banks.rowsOf('addition', 'א').find((x) => x.prompt.indexOf('3 פְעָמוֹת') !== -1);
  assert.deepEqual(plus.hear, [3, 2]);
});

test('grade-ג word problems add two-step items and «בכמה» vs «פי כמה» contrasts (#467)', () => {
  const words = banks.rowsOf('word_problems', 'ג');
  const tagged = words.filter((it) => Array.isArray(it.tags));
  assert.equal(tagged.length, 10);
  tagged.forEach((it) => {
    assert.equal(it.standard, banks.ST.WORD_TWO_STEP, it.id);
    assert.ok(it.level === 2 || it.level === 3, it.id);
    assert.equal(it.widget, undefined, it.id);
  });
  const contrast = tagged.filter((it) => it.tags.includes('contrast'));
  assert.equal(contrast.length, 5);
  const nums = (s) => (s.match(/\d+/g) || []).join(',');
  contrast.forEach((it) => {
    assert.match(it.prompt, /בכמה/, it.id);
    const twin = words.find((w) => /פי כמה/.test(w.prompt) && nums(w.prompt) === nums(it.prompt));
    assert.ok(twin, it.id + ' has no «פי כמה» twin');
    assert.notEqual(it.answer, twin.answer, it.id);
    assert.ok(it.hint.includes('פי כמה» היה ' + twin.answer), it.id);
  });
  const L2 = banks.itemsAtLevel('word_problems', 2, 'ג');
  assert.ok(L2.some((it) => it.tags && it.tags.includes('two_step')));
});

test('a prototype-key grade falls back instead of crashing', () => {
  ['constructor', 'toString', '__proto__', 'hasOwnProperty'].forEach((g) => {
    assert.equal(banks.isGrade(g), false, g);
    assert.deepEqual(banks.skillsForGrade(g), []);
    assert.deepEqual(banks.diagnosticItems(g), banks.diagnosticItems('א'));
  });
  banks.GRADES.forEach((g) => { assert.equal(banks.isGrade(g), true, g); });
});

test('classItems follows the selected grade and keeps the grade-1 default', () => {
  assert.deepEqual(banks.classItems(), banks.classItems('א'));
  assert.deepEqual(banks.classItems('constructor'), banks.classItems('א'));
  const g3 = banks.classItems('ג');
  assert.ok(g3.length > 0);
  assert.ok(g3.every((i) => i.grade === 'ג'));
  assert.ok(banks.classItems('ב').every((i) => i.grade === 'ב'));
  banks.GRADES.forEach((g) => { assert.ok(banks.classItems(g).every((i) => !i.typed), g + ' has typed items'); });
});

test('regroupItems is a grade-ב duo pack for beat mode (#465)', () => {
  const items = banks.regroupItems();
  assert.ok(items.length >= 12, 'only ' + items.length);
  items.forEach((it) => {
    assert.equal(it.grade, 'ב', it.id);
    assert.ok(banks.isShippable(it), it.id);
    assert.ok(!it.typed, it.id);
    assert.equal(it.g2.kind, 'duo', it.id);
    const g = it.g2;
    assert.ok(g.op === '+' ? g.a % 10 + g.b % 10 >= 10 : g.a % 10 < g.b % 10, it.id + ' does not regroup');
  });
});

test('a prompt repeats only where a decision keeps it (#1096)', () => {
  const all = banks.allItems();
  const byPrompt = new Map();
  all.forEach((it) => { byPrompt.set(it.prompt, (byPrompt.get(it.prompt) || []).concat(it)); });
  const repeats = [...byPrompt.values()].filter((its) => its.length > 1);

  // #751 keeps the twelve grade ב׳ cube counts in grade ד׳ too (test/musicWays.test.js).
  const cubes = (its) => its.length === 2
    && its.every((it) => it.standard === banks.ST.MASS_VOL && /תיבה|קובי/.test(it.prompt))
    && its.map((it) => it.grade).sort().join('') === 'בד';
  // One wording over another clock face: the question is in the picture.
  const faces = (its) => its.every((it) => it.widget === 'clock')
    && new Set(its.map((it) => JSON.stringify(it.clock))).size === its.length;
  const left = repeats.filter((its) => !cubes(its) && !faces(its));
  assert.deepEqual(left.map((its) => its.map((it) => it.id).join(' = ')), []);
  assert.equal(repeats.filter(cubes).length, 12);
});

test('23.11.2026: the five replaced items keep their ids, are worked out here, and sound (#1096)', () => {
  const all = banks.allItems();
  const byPrompt = new Map();
  all.forEach((it) => { byPrompt.set(it.prompt, (byPrompt.get(it.prompt) || []).concat(it)); });

  const dir = path.join(__dirname, '../src/lib/music');
  const mods = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => {
    try { return require(path.join(dir, f)); } catch (e) { return null; }
  }).filter((m) => m && typeof m.specForItem === 'function');
  const sounds = (it) => mods.some((m) => { try { return !!m.specForItem(it); } catch (e) { return false; } });

  const by = (id) => { const it = all.find((x) => x.id === id); assert.ok(it, id); return it; };
  const corner = by('א-geometry-306');
  assert.match(corner.prompt, /^פינת שולחן ריבועי/);
  assert.equal(corner.answer, 'כן', 'the corner of a square is a right angle');
  const sixty = by('א-geometry-307');
  assert.match(sixty.prompt, /60 מעלות/);
  assert.equal(sixty.answer, 'לא');
  // grade ה׳: denominators that need a common one
  const add = by('ה-fractions-437');
  assert.equal(add.prompt, '1/2 + 1/5 = ?');
  assert.equal(add.answer, (1 * 5 + 1 * 2) + '/' + (2 * 5));
  const sub = by('ה-fractions-439');
  assert.equal(sub.prompt, '3/4 − 1/3 = ?');
  assert.equal(sub.answer, (3 * 3 - 1 * 4) + '/' + (4 * 3));
  const isPrime = (n) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d);
  const prime = by('ו-division-1077');
  assert.match(prime.prompt, /שקטן מ־20\?$/);
  assert.equal(prime.answer, Array.from({ length: 20 }, (_, i) => i).filter(isPrime).pop());
  [corner, sixty, add, sub, prime].forEach((it) => {
    assert.ok(sounds(it), 'silent: ' + it.prompt);
    assert.ok(it.hint && !String(it.hint).includes(String(it.answer)), 'the hint gives the answer away: ' + it.prompt);
  });
  // the questions they replaced still live in the grade they belong to
  assert.equal(byPrompt.get('1/2 + 1/4 = ?').map((it) => it.grade).join(''), 'ד');
  assert.equal(byPrompt.get('מהו המספר הראשוני הזוגי היחיד?').map((it) => it.grade).join(''), 'ה');
  assert.equal(byPrompt.get('זווית ישרה שווה לכמה מעלות?').map((it) => it.grade).join(''), 'ב');
});
