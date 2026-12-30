// MelodyMath — which screen opens: the song home, or the full practice page.
//
// Loaded in <head>, before the body paints, so the practice page never flashes
// alone before the song home is there. Then it goes on right under it. A link into a screen of the practice page (?topic=,
// ?screen=, #tab-…, #import=…) always opens that screen directly.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.MM_SONG_BOOT = api; api.start(root);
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

  function start(win) {
    const page = win.document.documentElement;
    if (!opensHome(win.location)) return;
    page.classList.add('sh-open', 'sh-solo');
    // If the song home cannot start, the practice page is still there.
    win.addEventListener('load', function () {
      if (!win.MM_SONG_HOME?.mounted) page.classList.remove('sh-open', 'sh-solo');
    });
  }

  return { opensHome: opensHome, start: start };
});
