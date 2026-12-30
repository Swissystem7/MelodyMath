// MelodyMath — the taught numbers: values the curriculum fixes, kept in
// one place so item data and item answers can never drift apart.
//
// pi is the value the programme teaches (3.14). Circle items must read
// it from here (numbers.pi) — never Math.PI — so the numbers printed in
// a question and the expected answer are rounded the same way
// (issue #1193).
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_NUMBERS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  return { pi: 3.14 };
});
