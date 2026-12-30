// MelodyMath — keep math expressions left-to-right inside the Hebrew page.
//
// In an RTL paragraph the Unicode bidi algorithm reorders "40 + 40 = ?" into
// "? = 40 + 40". Israeli textbooks print expressions left-to-right, so every
// run that holds an operator is wrapped in an isolated LTR span. Hebrew text
// around it stays RTL. Output is escaped HTML, safe for innerHTML.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  // An operand: a number (3, 2.5, 3/4, 1,000), a blank (?, ☐, _) or a vulgar fraction.
  const OPERAND = '\\(?(?:\\d+(?:[.,/]\\d+)*|[?☐□_]+|[½⅓⅔¼¾⅕⅛])\\)?';
  // A colon followed by a space is a Hebrew label ("בדילוגי 2: 50, 48"), not
  // division; "3:00" and "10 : 2" still count. "שארית" is the word operator of
  // a division with remainder (see #93), but the word itself is Hebrew: inside one
  // left-to-right run the browser shows "3 שארית 2" as "שארית 2 3". So the numbers on
  // its two sides are left-to-right and the word stands between them in the page's order.
  // "=" before a lone "?" is prompt punctuation, not part of the numeric run.
  // Hyphen/colon are not operators inside Hebrew words (ו-5, למשל:).
  const OPERATOR = '(?:'
    + '\\s*[+×÷<>≠≤≥·*]\\s*'
    + '|\\s*(?<![\\u0590-\\u05FF])[\\-−–]\\s*'
    + '|\\s*=(?!\\s*\\?)\\s*'
    + '|\\s*שארית\\s*'
    + '|(?<!משל):'
    + '|\\s+:\\s+'
    + ')';
  const MATH_RUN = new RegExp(OPERAND + '(?:' + OPERATOR + OPERAND + ')+', 'g');
  const HEBREW = /[\u0590-\u05FF]/;
  const TRAILING_EQ_Q = /^ = \?$/;

  function mathRunSpan(s, run, at) {
    // «(כתבו כמו 3 שארית 2)»: a bracket the Hebrew around the run opened stays with the Hebrew.
    const opened = run.split('(').length, closed = run.split(')').length;
    if (closed > opened && run.endsWith(')')) return run.slice(0, -1);
    if (!HEBREW.test(s.slice(0, at)) && TRAILING_EQ_Q.test(s.slice(at + run.length))) {
      return run + ' = ?';
    }
    return run;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function mathRuns(text) {
    if (text == null) return [];
    return String(text).match(MATH_RUN) || [];
  }

  function mathHtml(text) {
    const s = String(text == null ? '' : text);
    let out = '';
    let last = 0;
    s.replace(MATH_RUN, function (run, at) {
      const span = mathRunSpan(s, run, at);
      const ltr = function (t) { return '<span class="math-ltr" dir="ltr">' + escapeHtml(t) + '</span>'; };
      // «1 ו־3/4 + 1/2»: the mixed number is read with the Hebrew around it, right to
      // left. As one left-to-right run the 1 would land beside the wrong fraction.
      const mixed = /\d ו־$/.test(s.slice(0, at)) || (/\d$/.test(run) && /^ ו־\d/.test(s.slice(at + run.length)));
      out += escapeHtml(s.slice(last, at))
        + (mixed ? span.split(/(\d+(?:[.,/]\d+)*)/).map(function (t, i) { return i % 2 ? ltr(t) : escapeHtml(t); }).join('')
          : span.split(/(\s*שארית\s*)/).map(function (t, i) { return i % 2 ? escapeHtml(t) : ltr(t); }).join(''));
      last = at + span.length;
      return run;
    });
    return out + escapeHtml(s.slice(last));
  }

  function setMath(el, text) {
    if (el) el.innerHTML = mathHtml(text);
  }

  return { mathRuns: mathRuns, mathHtml: mathHtml, setMath: setMath };
});
