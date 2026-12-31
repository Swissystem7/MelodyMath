// The short version of the demo unit, for a child who opens it alone.
//
// One short sentence with vowel signs, a button that reads it aloud, and the
// beats of the exercise (the same strip and drum as in the song home:
// src/components/BeatStepsPad.js). Every word of the full version stays as it
// was, one tap away («לנוסח המלא»): app.js draws it with the same functions as before.
//
// Markup and sentences only. State, checking and saving stay in app.js.
((root, factory) => {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MMPilotShort = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';
  const UNITS = ['music-1'];
  const KEY = 'mmPilot.v1.fullText';

  // What the child reads or hears. An exercise with beats takes its sentence from the strip.
  const SAY = Object.freeze({
    check: 'שָׁלוֹשׁ שְׁאֵלוֹת קְצָרוֹת. לֹא יוֹדְעִים? מְנַחֲשִׁים.',
    checkAfter: 'עוֹד שָׁלוֹשׁ שְׁאֵלוֹת קְצָרוֹת.',
    lesson: 'כָּל נְקִישָׁה הִיא 1. תּוֹפְפוּ וְסִפְרוּ.',
    bar: 'אֵיזֶה צְלִיל מְמַלֵּא אֶת הַמָּקוֹם הָרֵיק?',
    barRead: 'רֶבַע וְעוֹד רֶבַע. אֵיזֶה צְלִיל מְמַלֵּא אֶת הַמָּקוֹם הָרֵיק? 1 זֹאת תֵּבָה מְלֵאָה.',
    tens: 'כָּל עִגּוּל הוּא 10. הַשְׁתִּיקוּ אֶת הַמְּסֻמָּן. כַּמָּה נִשְׁאַר?',
    away: 'כָּל נְקִישָׁה מַשְׁתִּיקָה אֶחָד. כַּמָּה נִשְׁאֲרוּ?',
    barShort: 'עוֹד לֹא. נִשְׁאַר מָקוֹם רֵיק.',
    barOver: 'עוֹד לֹא. זֶה אָרֹךְ מִדַּי.',
    right: 'נָכוֹן!',
    reveal: 'הַתְּשׁוּבָה הִיא',
  });

  const has = (unit) => !!unit && UNITS.includes(unit.id);
  // The strip knows the exercises of grade א׳ by their written form.
  // Beats sound slowly enough to be counted. Taking tens away from tens is shown with drums of ten.
  const itemOf = (id, prompt, answer) => {
    const away = /[−-]/.test(prompt), tens = /^\d*0 [−-] \d*0 = \?$/.test(prompt);
    return { id: `pilot-${id}`, grade: 'א', skill: 'addition', prompt, answer, pace: tens ? 600 : 400, ...(away && { tens, say: tens ? SAY.tens : SAY.away }) };
  };
  const beatsFor = (item) => {
    const plans = root.MM_BEAT_PLAN;
    return !!(plans && root.MM_BEAT_STEPS && plans.plan(item));
  };

  const button = (act, text, more = '') => `<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="${act}" ${more}>${text}</button>`;
  const toFull = () => `<div class="mm-kid__more">${button('full-text', 'למבוגרים: לנוסח המלא', 'data-testid="full-text"')}</div>`;
  const toShort = () => `<div class="mm-kid__more">${button('short-text', 'לנוסח הקצר', 'data-testid="short-text"')}</div>`;
  // `read` is what the voice says when it is more than the sentence on the screen.
  const line = (text, testid, read = text) => `<div class="mm-kid__say"><button type="button" class="mm-kid__read" data-act="say" data-say="${read}" data-testid="say" aria-label="להקריא">🔊</button><p data-testid="${testid}">${text}</p></div>`;
  const soundOff = () => `<div class="mm-kid__more">${button('sound', '🔇 לְהַחְזִיר אֶת הַצְּלִיל', 'data-testid="sound-back"')}</div>`;
  const quietSign = () => '<p class="mm-kid__more" data-testid="quiet-sign">🔇 בְּלִי צְלִיל</p>';
  // The exercises of a check, said one by one.
  const checkRead = (say, items) => [say, ...items.map((it) => `${root.MM_BEAT_STEPS ? root.MM_BEAT_STEPS.spoken(it.q) : it.q}?`)].join(' ');
  const pad = (id) => `<div class="mm-kid__pad" data-kid-pad="${id}"></div>`;

  // The strip survives a redraw of the page: app.js draws everything again on every key.
  let held = null;
  function mountPad(page, item, say) {
    const spot = page.querySelector('[data-kid-pad]');
    if (!spot) { held = null; return; }
    if (held && held.id === item.id) { spot.appendChild(held.box); return; }
    const box = root.document.createElement('div');
    held = { id: item.id, box };
    spot.appendChild(box);
    root.MM_BEAT_STEPS.mount(box, item, { at: 0, round: [] });
    const read = box.querySelector('.bs-read');
    read.hidden = typeof root.speakHebrew !== 'function'; // pressed on purpose, so it speaks with the music off too
    if (!say) return;
    box.querySelector('.bs-say').textContent = say;
    read.onclick = () => speak(say);
  }
  const drop = () => { held = null; };

  function speak(text) {
    if (typeof root.speakHebrew === 'function') root.speakHebrew(text, { cancel: true });
  }

  function readFull(storage) { try { return storage.getItem(KEY) === '1'; } catch (_e) { return false; } }
  function saveFull(storage, on) {
    try { if (on) storage.setItem(KEY, '1'); else storage.removeItem(KEY); } catch (_e) { /* the choice lasts until the page closes */ }
  }

  return { KEY, SAY, UNITS, has, itemOf, beatsFor, toFull, toShort, soundOff, quietSign, checkRead, line, pad, mountPad, drop, speak, readFull, saveFull };
});
