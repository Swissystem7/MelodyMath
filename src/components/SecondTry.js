// MelodyMath — a second try in the practice page of grade א׳.
//
// A first mistake no longer shows the answer: the child reads "not yet", gets
// the way of the question (never a hint that holds the answer) and tries again.
// The report and the level still go by the first answer; a second try is help.
((root, factory) => {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_SECOND_TRY = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';
  let open = null; // { item, given }: the question that was missed once, and what was answered

  // The way, in one line. A drawn question has its own; otherwise the bank's hint, if it is one.
  function way(item) {
    const plans = root.MM_BEAT_PLAN, spec = plans?.plan(item);
    if (spec) return spec.picture ? 'מתחילים מההתחלה, ומונים צעד צעד בקול.' : plans.tells(item) ? 'מונים על האצבעות או על הפְעָמוֹת.' : item.hint;
    return plans?.tells(item) || !Number.isInteger(item.answer) ? 'מסתכלים שוב לאט, ומנסים עוד פעם.' : item.hint;
  }
  // True: this was a first mistake, the question stays open and nothing else should happen.
  function again(item, right, input, box) {
    if (!item || item.grade !== 'א' || right || (open && open.item === item)) return false;
    open = { item, given: input.value };
    box.className = 'feedback soft';
    box.textContent = `עוד לא. ${way(item)}`;
    box.classList.remove('hidden');
    input.value = '';
    if (input.focus) input.focus();
    return true;
  }
  // What the report keeps: the first answer.
  function first(item, right, given) {
    const missed = !!open && open.item === item, was = missed ? open.given : given;
    open = null;
    return { correct: missed ? false : right, given: was };
  }
  return { again, first, way };
});
