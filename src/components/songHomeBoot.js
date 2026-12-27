// MelodyMath — which screen opens: the song home, or the full practice page.
//
// Loaded in <head>, before the body paints, so the practice page never flashes
// behind the song home. A link into a screen of the practice page (?topic=,
// ?screen=, #tab-…, #import=…) always opens that screen directly.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.MM_SONG_BOOT = api;
  const el = root.document && root.document.documentElement;
  if (!el || !api.opensHome(root.location)) return;
  el.classList.add('sh-open');
  // If the song home cannot start, the practice page is still there.
  root.addEventListener('load', function () {
    if (!root.MM_SONG_HOME || !root.MM_SONG_HOME.mounted) el.classList.remove('sh-open');
  });
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  // Campaign and cache parameters say where a visit came from, not where it goes.
  const NEUTRAL = /^(utm_\w+|ref|source|v|fbclid|gclid)$/;

  function opensHome(loc) {
    if (!loc) return false;
    const hash = String(loc.hash || '');
    if (hash !== '' && hash !== '#') return false;
    let ok = true;
    new URLSearchParams(String(loc.search || '')).forEach(function (_, key) {
      if (!NEUTRAL.test(key)) ok = false;
    });
    return ok;
  }

  return { opensHome: opensHome };
});
