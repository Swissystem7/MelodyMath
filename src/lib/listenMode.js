// MelodyMath — listen mode: times-table facts by ear, with no screen (Refs #665).
//
// The device says a question, waits, then says the answer, so a child can
// practise in the car or with closed eyes. No answer is recorded and there is
// no score. This file only decides what is said and when; the screen in
// src/components/ListenMode.js plays it.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_LISTEN_MODE = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function deepFreeze(o) {
    Object.keys(o).forEach(function (k) { if (o[k] && typeof o[k] === 'object') deepFreeze(o[k]); });
    return Object.freeze(o);
  }

  const DATA = deepFreeze({
    session: {
      facts: 8,
      pause_ms: 4000,
      pause_ms_wait_pref: 8000,
      groove_bars_before: 1,
    },
    say_question: '{a} כפול {b}?',
    say_answer: '{a} כפול {b} שווה {c}',
    numbers_he: {
      0: 'אפס', 1: 'אחת', 2: 'שתיים', 3: 'שלוש', 4: 'ארבע', 5: 'חמש', 6: 'שש', 7: 'שבע', 8: 'שמונה', 9: 'תשע',
      10: 'עשר', 11: 'אחת עשרה', 12: 'שתים עשרה', 13: 'שלוש עשרה', 14: 'ארבע עשרה', 15: 'חמש עשרה', 16: 'שש עשרה', 17: 'שבע עשרה', 18: 'שמונה עשרה', 19: 'תשע עשרה',
      20: 'עשרים', 21: 'עשרים ואחת', 22: 'עשרים ושתיים', 23: 'עשרים ושלוש', 24: 'עשרים וארבע', 25: 'עשרים וחמש', 26: 'עשרים ושש', 27: 'עשרים ושבע', 28: 'עשרים ושמונה', 29: 'עשרים ותשע',
      30: 'שלושים', 31: 'שלושים ואחת', 32: 'שלושים ושתיים', 33: 'שלושים ושלוש', 34: 'שלושים וארבע', 35: 'שלושים וחמש', 36: 'שלושים ושש', 37: 'שלושים ושבע', 38: 'שלושים ושמונה', 39: 'שלושים ותשע',
      40: 'ארבעים', 41: 'ארבעים ואחת', 42: 'ארבעים ושתיים', 43: 'ארבעים ושלוש', 44: 'ארבעים וארבע', 45: 'ארבעים וחמש', 46: 'ארבעים ושש', 47: 'ארבעים ושבע', 48: 'ארבעים ושמונה', 49: 'ארבעים ותשע',
      50: 'חמישים', 51: 'חמישים ואחת', 52: 'חמישים ושתיים', 53: 'חמישים ושלוש', 54: 'חמישים וארבע', 55: 'חמישים וחמש', 56: 'חמישים ושש', 57: 'חמישים ושבע', 58: 'חמישים ושמונה', 59: 'חמישים ותשע',
      60: 'שישים', 61: 'שישים ואחת', 62: 'שישים ושתיים', 63: 'שישים ושלוש', 64: 'שישים וארבע', 65: 'שישים וחמש', 66: 'שישים ושש', 67: 'שישים ושבע', 68: 'שישים ושמונה', 69: 'שישים ותשע',
      70: 'שבעים', 71: 'שבעים ואחת', 72: 'שבעים ושתיים', 73: 'שבעים ושלוש', 74: 'שבעים וארבע', 75: 'שבעים וחמש', 76: 'שבעים ושש', 77: 'שבעים ושבע', 78: 'שבעים ושמונה', 79: 'שבעים ותשע',
      80: 'שמונים', 81: 'שמונים ואחת', 82: 'שמונים ושתיים', 83: 'שמונים ושלוש', 84: 'שמונים וארבע', 85: 'שמונים וחמש', 86: 'שמונים ושש', 87: 'שמונים ושבע', 88: 'שמונים ושמונה', 89: 'שמונים ותשע',
      90: 'תשעים', 91: 'תשעים ואחת', 92: 'תשעים ושתיים', 93: 'תשעים ושלוש', 94: 'תשעים וארבע', 95: 'תשעים וחמש', 96: 'תשעים ושש', 97: 'תשעים ושבע', 98: 'תשעים ושמונה', 99: 'תשעים ותשע',
      100: 'מאה',
    },
    strings_he: {
      card_title: 'מצב שמיעה',
      card_lead: 'שומעים שאלה, עונים בקול, שומעים את התשובה. בלי להסתכל על המסך.',
      start: 'להתחיל להקשיב',
      pause: 'השהה',
      resume: 'להמשיך',
      end: 'סיום',
      done: 'סיימנו {n} שאלות בשמיעה 🎧',
      no_voice: 'במכשיר הזה אין קול בעברית, אז מצב שמיעה לא זמין כאן',
      quiet_on: 'מצב שקט פועל, אז מצב שמיעה כבוי',
    },
  });

  // 56 -> 'חמישים ושש'
  function say(n) {
    return Object.prototype.hasOwnProperty.call(DATA.numbers_he, n) ? DATA.numbers_he[n] : String(n);
  }

  function fill(template, a, b, c) {
    return template.replace('{a}', say(a)).replace('{b}', say(b)).replace('{c}', say(c));
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // n facts of the given tables, mixed by the seed. 4 × 6 and 6 × 4 are one
  // fact, so only one of them is asked in a session.
  function buildSession(factors, seed, n) {
    const random = mulberry32(Number(seed) || 0);
    const facts = [];
    (Array.isArray(factors) ? factors : []).forEach(function (a) {
      for (let b = 1; b <= 10; b++) facts.push([a, b]);
    });
    for (let i = facts.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const t = facts[i]; facts[i] = facts[j]; facts[j] = t;
    }
    const seen = {};
    return facts.filter(function (f) {
      const key = Math.min(f[0], f[1]) + 'x' + Math.max(f[0], f[1]);
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    }).slice(0, n === undefined ? DATA.session.facts : n).map(function (f) {
      const a = f[0], b = f[1], c = a * b;
      return { a: a, b: b, c: c, question: fill(DATA.say_question, a, b, c), answer: fill(DATA.say_answer, a, b, c) };
    });
  }

  // One fact: a bar of groove, the question, time to answer aloud, the answer.
  function plan(item, prefs) {
    const s = DATA.session;
    return [
      { type: 'groove', bars: s.groove_bars_before },
      { type: 'speak', text: item.question },
      { type: 'pause', ms: prefs && prefs.wait ? s.pause_ms_wait_pref : s.pause_ms },
      { type: 'speak', text: item.answer },
    ];
  }

  function available(prefs, voices) {
    if (prefs && prefs.quiet) return { ok: false, reason: 'quiet' };
    const hebrew = Array.from(voices || []).some(function (v) { return v && /^he/i.test(v.lang); });
    return hebrew ? { ok: true, reason: null } : { ok: false, reason: 'no_voice' };
  }

  return { DATA: DATA, say: say, buildSession: buildSession, plan: plan, available: available };
});
