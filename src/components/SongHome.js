// MelodyMath — the song home: the screen that opens the app.
//
// A shelf of instruments, one per skill of the chosen grade. Eight questions
// from the app's own bank build one song. This file owns the screens; the
// questions, the grade, the times-table gate, the sensory settings, the
// teacher report and "my song" all stay in the modules that already own them.
//
// Nothing of the practice page (index.html) is replaced or put away. On the home
// screen it goes on right under the shelf, all of it, in its own order and words,
// and its tabs are the bar at the bottom. A question here is the whole exercise:
// its picture, its number strip, its musical way and the free pad come from the
// same functions the practice page calls, and stand open beside the question.
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.MM_SONG_HOME = api; api.mount(root);
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const STORE_KEY = 'mm-song-v1';
  const ROUND = 8;
  const HISTORY_MAX = 60;
  const MAX_ANSWER = 12;
  const GRADE_LETTERS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];

  // How an item is answered here. Every exercise of the bank has a way:
  // options to tap, the coloured digit keys (with more marks when the answer can
  // need them), or a text box, the one the practice page has.
  const YES_NO = [[/\(כן\/לא\)/, ['כן', 'לא']], [/נכון או לא נכון/, ['נכון', 'לא נכון']], [/זוגי או אי[־-]זוגי/, ['זוגי', 'אי־זוגי']]];
  const plainText = (v) => String(v).replace(/[\s\u05BE\u2011\u2013-]/g, '');
  function optionsOf(item) {
    const prompt = String(item.prompt), answer = plainText(item.answer);
    const has = (list) => list.some((v) => plainText(v) === answer);
    if (Array.isArray(item.choices) && has(item.choices)) return item.choices.map(String);
    if (!/[א-ת]/.test(answer) || /\d/.test(answer)) return null;
    const known = YES_NO.find(([re, list]) => re.test(prompt) && has(list));
    if (known) return known[1];
    // «חדה, ישרה, קהה או שטוחה?»: the question itself lists what can be answered.
    for (const m of prompt.matchAll(/([א-ת־]+(?:, [א-ת־]+)*) או ([א-ת־]+)/g)) {
      const list = [...m[1].split(', '), m[2]];
      if (has(list)) return list;
    }
    return null;
  }
  function wayToAnswer(item) {
    const options = optionsOf(item);
    if (options) return { by: 'options', options };
    const answer = String(item.answer);
    if (/שארית/.test(answer)) return { by: 'keys', marks: ['שארית'] };
    if (/^[\d\s./:%]+$|^\d+ ו־\d+\/\d+$/.test(answer)) {
      const more = !/^\d+$/.test(answer) || /fraction|decimal|percent/.test(String(item.skill));
      return { by: 'keys', marks: more ? ['/', '.', ':', 'ו־', '%'] : [] };
    }
    return { by: 'text' };
  }

  // The skills of a grade, all of them, in the order of the bank.
  const skillsOf = (items) => [...new Set(items.map((it) => it.skill))];

  function shuffled(list, random) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Four easy, three medium, one hard. A thin level is filled from the others.
  function pickRound(pool, random) {
    if (!pool.length) return [];
    const rnd = random || Math.random;
    const at = (level) => shuffled(pool.filter((it) => it.level === level), rnd);
    const levels = [at(1), at(2), at(3)];
    const out = [...levels[0].splice(0, 4), ...levels[1].splice(0, 3), ...levels[2].splice(0, 1)];
    const rest = levels.flat();
    while (out.length < ROUND && rest.length) out.push(rest.shift());
    out.sort((a, b) => a.level - b.level);
    while (out.length < ROUND) out.push(pool[Math.floor(rnd() * pool.length)]);
    return out;
  }

  // A live round, saved so a reload (or a screen that went to sleep) does
  // not lose the child's place. Twelve hours: long enough for a school
  // day and homework, short enough that tomorrow starts a fresh song.
  const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

  // The round as it can be stored: the items by id, where the child is,
  // the notes already won, and whether the current question is still
  // open ('ask') or already answered ('done').
  function liveFromRound(R, grade, now) {
    if (!R || !Array.isArray(R.q) || !R.q.length) return null;
    const it = R.q[R.i] || {};
    return {
      v: 1, at: now, grade, skill: R.s, key: R.key,
      ids: R.q.map((x) => x.id), i: R.i, notes: R.notes.slice(),
      phase: R.lock ? 'done' : 'ask', given: R.lock ? String(R.first || '') : '',
      level: it.level || 1,
    };
  }

  // A stored round, checked the way cleanStore checks the store: any
  // doubt — old, torn, written by another version — and it is nothing.
  function cleanLive(raw, now) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (raw.v !== 1 || typeof raw.at !== 'number' || now - raw.at > SESSION_TTL_MS || raw.at > now + 60000) return null;
    if (!GRADE_LETTERS.includes(raw.grade) || typeof raw.skill !== 'string' || !raw.skill) return null;
    if (!Array.isArray(raw.ids) || raw.ids.length !== ROUND || raw.ids.some((x) => typeof x !== 'string')) return null;
    if (!Number.isInteger(raw.i) || raw.i < 0 || raw.i >= ROUND) return null;
    if (raw.phase !== 'ask' && raw.phase !== 'done') return null;
    if (!Array.isArray(raw.notes) || raw.notes.length !== raw.i + (raw.phase === 'done' ? 1 : 0)) return null;
    if (raw.notes.some((n) => n !== null && (!Number.isInteger(n) || n < 0 || n > 9))) return null;
    if (!Number.isInteger(raw.level) || raw.level < 1 || raw.level > 3) return null;
    return { v: 1, at: raw.at, grade: raw.grade, skill: raw.skill, key: raw.key, ids: raw.ids.slice(), i: raw.i, notes: raw.notes.slice(), phase: raw.phase, given: String(raw.given || ''), level: raw.level };
  }

  // The round back from its stored form. Every id must still be an item
  // of the bank (ids are positional; a new deploy can move them), or the
  // whole round is dropped rather than resumed onto wrong questions.
  function roundFromLive(live, byId) {
    if (!live) return null;
    const q = [];
    for (const id of live.ids) {
      const it = byId[id];
      if (!it) return null;
      q.push(it);
    }
    return { q, i: live.i, notes: live.notes.slice(), phase: live.phase, given: live.given };
  }

  // Where a resume lands: the first question the child has not
  // answered. A snapshot taken on the answer screen ('done') lands
  // on the NEXT question — the child does not meet yesterday's
  // feedback again and wonder whether to answer it twice. Null
  // when nothing is left to land on.
  function landingOf(live) {
    if (!live || !Array.isArray(live.ids)) return null;
    const index = live.phase === 'done' ? live.i + 1 : live.i;
    if (index >= live.ids.length) return null;
    return { index, question: index + 1 };
  }

  function cleanStore(raw) {
    const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const map = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    return { got: map(src.got), last: map(src.last), hist: map(src.hist), live: cleanLive(src.live, Date.now()) };
  }

  // ---------- the rest of the app, reached from here ----------
  // tab: a tab of the practice page. at: the part to scroll to. press: a button to press there.
  const PLACES = [
    { group: 'עוד דרכים לתרגל', items: [
      { art: 'xylo', name: 'תרגול לפי כיתה', sub: 'אבחון קצר, ואז תרגול אישי על מה שפספסנו', tab: 'remediation', at: 'rmStart' },
      { art: 'piano', name: 'שיעורים מודרכים', sub: 'מבינים את הרעיון לפני שמתרגלים', tab: 'lessons', at: 'lessonsGrid' },
      { art: 'tamb', name: 'משחקי מוזיקה', sub: 'מנגנים יחד, צייד התווים, לוח הכפל כשיר', tab: 'musicGames' },
      { art: 'drum', name: 'מסע הנקודות', sub: 'לומדים דרך משחק', tab: 'remediation', at: 'plCard' },
      { art: 'metro', name: 'על הפַּעֲמָה', sub: 'עונים לפי הקצב', tab: 'beatMode', at: 'beatGate' },
      { art: 'trumpet', name: 'צלילים וטמפו', sub: 'שברים מוזיקליים ויחסים בין צלילים', tab: 'practice', at: 'start' },
      { art: 'pan', name: 'מעבדה', sub: 'מקצב וצליל לנגן בהם חופשי', tab: 'playground' },
      { art: 'guitar', name: 'השיר שלי', sub: 'המשפטים שפתחתם ב־5 נכונות ברצף', tab: 'remediation', at: 'mySong' },
      { art: 'bell', name: 'היעד שלי להיום', sub: 'כל תשובה נכונה מוסיפה תיבה לשיר', tab: 'remediation', at: 'setlistGoal' },
    ] },
    { group: 'למורים ולהורים', items: [
      { art: 'tamb', name: 'מצב כיתה', sub: 'מפגש קצר על המסך, תלמיד אחרי תלמיד', tab: 'classMode', at: 'classGate' },
      { art: 'acc', name: 'דוח מורה', sub: 'לוח כיתה, מכתב להורים, דפי עבודה, תעודה', tab: 'teacherReport' },
      { art: 'flute', name: 'קוד כיתה ושם תלמיד/ה', sub: 'כדי שהתרגול יירשם בדוח המורה', tab: 'remediation', at: 'whoBar' },
      { art: 'triangle', name: 'קוד QR ושיתוף מהיר', sub: 'קישור לאתר, ייצוא וייבוא', tab: 'remediation', press: 'qrShareBtn' },
      { art: 'metro', name: 'מקצב אופציונלי', sub: 'נקישה לקצב, לא טיפול', tab: 'remediation', at: 'metroBar' },
    ] },
  ];
  const PAGES = [
    ['program.html', 'תוכנית הלימודים א׳–ו׳'], ['curriculum.html', 'כיסוי תוכנית ומוקדי כשל'], ['music-map.html', 'מפת הקשר: מתמטיקה ומוזיקה'], ['check.html', 'בדיקה לפני ואחרי יחידה'],
    ['pilot/index.html', 'הדגמה למורים'], ['offer.html', 'ניסוי כיתתי · 4 שבועות · חינם'], ['frequency.html', 'מעבדת תדרים · העשרה ה׳–ו׳'],
    ['functions.html', 'שומעים פונקציה'], ['rhythm-fill.html', 'שברים במקצב · כיתה ג׳'], ['clap-party.html', 'מסיבת המחיאות · כיתה א׳'], ['landing.html', 'אודות'], ['privacy.html', 'פרטיות'],
  ];
  // The tabs of the practice page: a drawing and a line for each. The names are read from the tabs.
  const AREAS = [
    ['remediation', 'xylo', 'אבחון קצר, תרגול אישי, מיקסטייפ ומסע הנקודות'],
    ['lessons', 'piano', 'מבינים את הרעיון לפני שמתרגלים'],
    ['practice', 'trumpet', 'שברים מוזיקליים, יחסים בין צלילים וטמפו'],
    ['playground', 'pan', 'שומעים תדר ובונים מקצב'],
    ['musicGames', 'tamb', 'תזמורת, צייד התווים, לוח הכפל כשיר'],
    ['classMode', 'bell', 'מפגש של 8 דקות, תלמיד אחרי תלמיד'],
    ['beatMode', 'metro', 'עונים לפי הקצב'],
    ['teacherReport', 'acc', 'לוח כיתה, מכתב להורים, דפי עבודה, תעודה'],
  ];
  // The music games, each by its own card. Their names are read from the cards.
  const GAMES = [
    ['ensCard', 'tamb'], ['fhCard', 'bell'], ['ttgCard', 'drum'], ['lmCard', 'pan'], ['fbpCard', 'xylo'], ['nllCard', 'flute'], ['bcCard', 'triangle'], ['trCard', 'metro'],
    ['rmCard', 'drum'], ['dbCard', 'acc'], ['ggCard', 'guitar'], ['lsCard', 'piano'], ['bbCard', 'trumpet'], ['pmCard', 'pan'], ['mspCard', 'xylo'], ['myInstCard', 'guitar'],
  ];
  const SETTINGS = [['quiet', 'שקט'], ['large', 'אות גדולה'], ['contrast', 'ניגודיות גבוהה'], ['speak', 'הקראה'], ['wait', 'המתנה ארוכה']];

  const SHELL = `<div class="sh" lang="he" dir="rtl">
<section id="home">
  <header class="bar"><a class="brand" href="./" dir="ltr">MelodyMath</a><div class="acts"><button type="button" id="more" class="ic">עוד</button><button type="button" id="snd" class="ic"></button><button type="button" id="big" class="ic" aria-label="אותיות גדולות">א<i>א</i></button></div></header>
  <div class="wall">
    <div class="intro">
      <div class="say"><h1 tabindex="-1">מה מנגנים היום?</h1><p>כל תשובה נכונה מוסיפה צליל. שמונה תשובות, ויש לך שיר.</p>
        <div class="grades" role="group" aria-label="כיתה"><span aria-hidden="true">כיתה</span><div id="grades"></div></div></div>
      <button type="button" class="hero" id="go"><span class="arch"><svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" id="heroArt"></svg></span><span class="cta"><b id="goT"></b><small id="goS"></small><i aria-hidden="true"></i></span></button>
    </div>
    <div id="resume" class="resume" hidden><h2>ממשיכים מאיפה שעצרנו</h2><p id="resumeT"></p><div class="endb"><button type="button" class="a" id="resumeGo">ממשיכים</button><button type="button" class="b" id="resumeNew">להתחיל מחדש</button></div></div>
    <h2 class="shelfT" id="shelfT"></h2>
    <ul id="niches" class="niches"></ul>
    <h2 class="shelfT">משחקי מוזיקה</h2>
    <ul id="games" class="games"></ul>
    <h2 class="shelfT">אזורי תרגול</h2>
    <ul id="areas" class="tiles"></ul>
  </div>
  <footer class="adult"><div><h2>למורים ולהורים</h2><p>בלי הרשמה ובלי חשבון. ההתקדמות נשמרת רק במכשיר הזה.</p><p class="say2" id="who"></p></div>
    <div class="btns"><button type="button" data-tab="classMode" data-at="classGate">מצב כיתה</button><button type="button" data-tab="teacherReport">דוח מורה</button><button type="button" class="all" id="all">כל האפשרויות</button></div>
    <nav aria-label="מידע למבוגרים"><a href="curriculum.html">כיסוי תוכנית ומוקדי כשל</a><a href="offer.html">ניסוי כיתתי · 4 שבועות · חינם</a><a href="privacy.html">פרטיות</a></nav></footer>
</section>
<section id="menu" hidden></section>
<section id="play" hidden aria-label="תרגול">
  <header class="pbar"><button type="button" id="x" class="ic" aria-label="יציאה מהתרגול">✕</button><div class="staff" id="staff" role="img"></div></header>
  <div class="scene" id="scene"><div class="card" id="card"></div><div class="music" id="music"><slot name="music"></slot></div></div>
  <div class="dock" id="dock">
    <div class="hint" id="hint" role="status"></div>
    <div class="ans"><output id="out" aria-live="polite" aria-label="התשובה שלך"></output><slot name="answer"></slot><button type="button" class="del" id="del">למחוק</button><button type="button" class="chk" id="chk">בדיקה</button></div>
    <div class="options" id="options" role="group" aria-label="אפשרויות תשובה"></div>
    <div class="marks" id="marks" role="group" aria-label="סימנים"></div>
    <div class="keys" id="keys" dir="ltr" role="group" aria-label="מקשי ספרות"></div>
  </div>
</section>
<section id="end" hidden></section>
</div>`;

  // Clay-xylophone colours and a pentatonic scale, so every tune sounds right.
  const KEY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  const COL = { 1: '#c02f2a', 2: '#c94a17', 3: '#f2a93b', 4: '#f6cf4a', 5: '#3d7f3d', 6: '#14776b', 7: '#1579a8', 8: '#3d56b0', 9: '#7a3f9b', 0: '#a83a6e' };
  const HZ = { 1: 261.6, 2: 293.7, 3: 329.6, 4: 392, 5: 440, 6: 523.3, 7: 587.3, 8: 659.3, 9: 784, 0: 880 };
  const NICHE = [['#f2a93b', '#c9801a'], ['#1597a5', '#0c6d79'], ['#f7e3cc', '#dcb893'], ['#5a2f55', '#3a1430'], ['#e58a6a', '#b85a3a'], ['#4f8f5b', '#33683f']];
  const EMOJI = { '🥁': 'drum', '🔔': 'bell', '🎺': 'trumpet' };
  const ink = (n) => (n === 3 || n === 4 ? '#3a1430' : '#fff');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function promptHtml(prompt, svg) {
    const text = String(prompt), bare = text.replace(/\s*\(כתבו בלי פסיק\)/, '');
    if (/^[\d\s+−\-×:=?.,/()□☐_]+$/.test(bare)) return { sum: true, html: esc(bare), ...(bare === text ? {} : { note: '(כתבו בלי פסיק)' }) };
    if (/🥁|🔔|🎺/u.test(text)) {
      return { sum: false, html: esc(text)
        .replace(/((?:🥁|🔔|🎺)\s*)+/gu, (m) => `<span class="rowi">${m.match(/🥁|🔔|🎺/gu).map((e) => svg(EMOJI[e])).join('')}</span>`) };
    }
    return { sum: false, html: typeof mathHtml === 'function' ? mathHtml(text) : esc(text) };
  }

  function mount(win) {
    const doc = win.document;
    const boot = win.MM_SONG_BOOT;
    const drawings = win.MM_SONG_ART;
    if (!boot || !drawings || !doc.body || !doc.body.attachShadow || typeof itemsForGrade !== 'function') return false;
    const { ART, INSTR } = drawings;
    const host = doc.createElement('div');
    host.id = 'songHome';
    const shadow = host.attachShadow({ mode: 'open' });
    // The parts of an exercise that the practice page's own functions fill. They stay in the page, so its styles reach them.
    host.innerHTML = '<div slot="music" id="shMusic" class="card"><div id="shWidget" class="hidden"></div><div id="shNumberPlay" class="number-play-slot"></div><p id="shWay" class="music-way hidden"></p></div><input slot="answer" id="shAnswer" dir="rtl" autocomplete="off" placeholder="הקלידו תשובה" aria-label="תשובה">';
    shadow.innerHTML = `<link rel="stylesheet" href="src/components/songHome.css">${SHELL}`;
    doc.body.insertBefore(host, doc.body.firstChild);
    const page = shadow.querySelector('.sh');
    page.style.visibility = 'hidden';
    const reveal = () => { page.style.visibility = ''; };
    shadow.querySelector('link').addEventListener('load', reveal);
    shadow.querySelector('link').addEventListener('error', reveal);

    const $ = (s, r) => (r || shadow).querySelector(s);
    const svg = (k) => `<svg viewBox="0 0 120 120" aria-hidden="true">${ART[k]}</svg>`;
    const artOf = (skill) => (INSTR[skill] || INSTR.addition)[0];
    const part = (id) => doc.getElementById(id);
    const field = part('shAnswer');
    const nameOf = (skill) => skillHe(skill).replace(' — ', ' · '); // grade ד has two of «שברים»
    const screens = ['home', 'menu', 'play', 'end'];
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    let R = null;

    let store = cleanStore(null);
    try { store = cleanStore(JSON.parse(win.localStorage.getItem(STORE_KEY) || '{}')); } catch (e) { /* private mode */ }
    const save = () => { try { win.localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* private mode */ } };
    const saveLive = () => { if (!R || R.restoring) return; store.live = liveFromRound(R, selectedGrade, Date.now()); save(); };
    const clearLive = () => { if (store.live) { store.live = null; save(); } };
    const got = (skill) => Number(store.got[`${selectedGrade}:${skill}`]) || 0;

    // ---------- settings: the same ones the practice page uses ----------
    const prefs = () => loadAccess();
    const quiet = () => !!(prefs().quiet || win.__mmAudioMuted);
    function flip(key) {
      if (key === 'quiet' && win.__mmAudioMuted) doc.getElementById('btn-toggle-mute')?.click();
      else {
        const next = toggleAccess(key);
        applyAccessToDocument(next, doc);
        doc.querySelector(`#mm-access [data-acc="${key}"]`)?.setAttribute('aria-pressed', String(!!next[key]));
        if (key === 'speak') cancelSpeech();
      }
      if (quiet()) hush();
      paintSettings();
    }
    function paintSettings() {
      const p = prefs(), on = !quiet(), big = !!p.large || doc.body.classList.contains('text-large');
      page.classList.toggle('big', big);
      page.classList.toggle('hc', !!p.contrast || doc.body.classList.contains('theme-high-contrast'));
      $('#snd').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor"/>${on ? '<path d="M15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;
      $('#snd').setAttribute('aria-label', on ? 'להשתיק צלילים' : 'להפעיל צלילים');
      $('#big').setAttribute('aria-pressed', String(big));
      shadow.querySelectorAll('[data-set]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.set === 'quiet' ? !on : !!p[b.dataset.set])); });
    }

    // ---------- sound, on the page's one AudioContext ----------
    let bus = null;
    function out() {
      if (quiet()) return null;
      const ac = getSharedAudioContext();
      if (!ac) return null;
      if (ac.state === 'suspended') ac.resume();
      if (!bus || bus.context !== ac) { bus = ac.createGain(); bus.connect(ac.destination); }
      return ac;
    }
    function hush() { if (bus) { bus.disconnect(); bus = null; } }
    function strike(at, peak, len, parts) {
      const ac = out();
      if (!ac) return;
      const t = ac.currentTime + at, g = ac.createGain();
      g.connect(bus);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      parts.forEach(([from, to, vol]) => {
        const o = ac.createOscillator(), k = ac.createGain();
        o.frequency.setValueAtTime(from, t);
        if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + 0.16);
        k.gain.value = vol;
        o.connect(k).connect(g);
        o.start(t);
        o.stop(t + len);
      });
    }
    const tone = (n, at, len) => strike(at || 0, 0.32, len || 0.7, [[1, 1], [3.93, 0.28], [9.2, 0.08]].map(([m, v]) => [HZ[n] * m, HZ[n] * m, v]));
    const beat = (at) => strike(at || 0, 0.5, 0.24, [[190, 58, 1]]);

    // ---------- moving between screens ----------
    function show(id) {
      screens.forEach((s) => { $(`#${s}`).hidden = s !== id; });
      // Home has the practice page under it. A round, its song and the options fill the screen.
      doc.documentElement.classList.toggle('sh-solo', id !== 'home');
      win.scrollTo(0, 0);
    }
    function silence() {
      part('shNumberPlay')?._np?.stop?.();
      stopItemMusic();
    }
    function stop() {
      timers.forEach(clearTimeout);
      timers.clear();
      hush();
      if (R) silence();
      cancelSpeech();
      if (R) { endTeacherSession(); } // leaving keeps the live snapshot (owner's ruling): an accidental exit must not lose the round — it comes back as the resume card. Only finishing a round and 'start over' clear it, and both call clearLive themselves.
      R = null;
    }
    const isOpen = () => doc.documentElement.classList.contains('sh-open');
    const onHome = () => isOpen() && !$('#home').hidden;
    const close = () => { doc.documentElement.classList.remove('sh-open', 'sh-solo'); };
    function openHome(focus) {
      stop();
      doc.documentElement.classList.add('sh-open');
      paintHome();
      show('home');
      if (focus) $('#home h1').focus({ preventScroll: true });
    }
    function openMenu() {
      stop();
      doc.documentElement.classList.add('sh-open');
      paintSettings();
      show('menu');
      $('#menu h1').focus({ preventScroll: true });
    }
    // The address names the tab, so a reload or a shared link opens the same place.
    function openPlace(place, replace) {
      stop();
      const url = `#tab-${place.tab}`;
      if (replace) win.history.replaceState({ sh: 'app' }, '', url);
      else win.history.pushState({ sh: 'app' }, '', url);
      close();
      showTab(place.tab);
      // The report opens at its adult gate, which scrolls to itself.
      const at = doc.getElementById(place.at || place.tab);
      if (at && !place.press && place.tab !== 'teacherReport') {
        if (at.tagName === 'DETAILS') at.open = true;
        at.style.scrollMarginTop = '76px'; // clear of the sticky way home
        at.scrollIntoView({ block: 'start' });
      }
      if (place.press) doc.getElementById(place.press)?.click();
    }
    const showTab = (id) => { doc.getElementById(`tab-${id}`)?.click(); };
    // The tab named by the address. The report is opened by the page itself, behind its adult gate.
    function showNamedTab() {
      const m = /^#tab-(\w+)$/.exec(win.location.hash);
      if (m && m[1] !== 'teacherReport') showTab(m[1]);
    }
    // On home a part of the practice page opens in place, and the page moves to it.
    function goTo(tab, id) {
      showTab(tab);
      later(() => {
        const at = part(id || tab);
        if (!at || part(tab)?.hidden) return; // the adult gate asks first, and scrolls to itself
        at.scrollIntoView({ block: 'start' });
        part(`tab-${tab}`).scrollIntoView({ block: 'nearest', inline: 'center' });
      }, 0);
    }
    // Back and forward: the address decides between the two pages, the state between our screens.
    win.addEventListener('popstate', (e) => {
      if (!boot.opensHome(win.location)) {
        if (isOpen() && win.location.hash !== '#main') { // «דלגו לתוכן» stays on the page
          stop();
          close();
          showNamedTab();
        }
        return;
      }
      if (e.state?.sh === 'menu') openMenu();
      else openHome(true);
    });
    // Every screen but home was pushed by this file, so back leads home.
    const leave = () => win.history.back();

    // ---------- home ----------
    // The grade, the child's name and the settings can also be changed further down the page.
    let painted = '';
    const state = () => `${selectedGrade}|${who.name || ''}`;
    function follow() {
      if (!onHome()) return;
      if (painted === state()) paintSettings();
      else paintHome();
    }
    function paintHome() {
      painted = state();
      const items = practiceForGrade(selectedGrade);
      const skills = skillsOf(items);
      $('#grades').innerHTML = GRADE_LETTERS.map((g) => `<button type="button" aria-pressed="${g === selectedGrade}" aria-label="כיתה ${g}׳">${g}</button>`).join('');
      $('#grades').querySelectorAll('button').forEach((b, i) => {
        b.onclick = () => { saveGrade(GRADE_LETTERS[i]); tone(i + 1); paintHome(); $('#grades').children[i].focus(); };
      });
      const next = skills.includes(store.last[selectedGrade]) ? store.last[selectedGrade] : skills[0];
      const n = got(next);
      $('#goT').textContent = nameOf(next);
      $('#goS').textContent = n ? `${n === 1 ? 'צליל אחד' : `${n} צלילים`} בשיר הטוב שלך` : 'שמונה שאלות, שיר אחד';
      $('#go').onclick = () => start(next);
      $('#shelfT').textContent = `הכלים של כיתה ${selectedGrade}׳`;
      $('#niches').innerHTML = skills.map((s, i) => {
        const [a, b] = NICHE[(i + (i >> 1)) % NICHE.length], k = got(s);
        return `<li><button type="button" class="niche" data-s="${s}" style="--n:${a};--nd:${b}"><span class="box">${svg(artOf(s))}</span><b>${esc(nameOf(s))}</b><span class="dots" ${k ? `role="img" aria-label="${k} מתוך ${ROUND} צלילים"` : 'aria-hidden="true"'}>${Array.from({ length: ROUND }, (_, j) => `<i class="${j < k ? 'on' : ''}"></i>`).join('')}</span></button></li>`;
      }).join('');
      $('#niches').querySelectorAll('button').forEach((b) => { b.onclick = () => start(b.dataset.s); });
      paintResume();
      const name = who.name;
      $('#who').innerHTML = name
        ? `התרגול נרשם בדוח של <b>${esc(name)}</b>. <button type="button">להחליף תלמיד</button>`
        : 'רוצים לראות את התרגול בדוח המורה? <button type="button">לבחור שם תלמיד</button>';
      $('#who button').onclick = () => goTo('remediation', 'whoBar');
      paintSettings();
    }

    // ---------- resuming a round ----------
    // The card is only ever painted; nothing resumes until it is pressed.
    function paintResume() {
      const live = store.live;
      const land = landingOf(live);
      const ok = !!live && !!land && live.grade === selectedGrade && skillsOf(practiceForGrade(selectedGrade)).includes(live.skill);
      $('#resume').hidden = !ok;
      if (!ok) return;
      const notes = live.notes.filter((n) => n !== null && n !== undefined).length;
      const lvl = typeof levelHe === 'function' ? levelHe(live.level) : live.level;
      $('#resumeT').textContent = `${nameOf(live.skill)} · ממשיכים משאלה ${land.question} מתוך ${ROUND} · רמה ${live.level} (${lvl}) · ${notes} צלילים בשיר`;
    }
    // What a note of the song shows: the answer itself (10 is 10 in the song, not 0), unless it is too long for the note.
    function songWord(it, note) {
      const whole = String(win.MM_BEAT_STEPS?.said(it) ?? it.answer);
      return whole.length > 6 ? note : whole;
    }
    function restoreLive() {
      const live = store.live;
      if (!live || live.grade !== selectedGrade) return;
      const byId = {};
      poolForSkill(live.skill).forEach((it) => { byId[it.id] = it; });
      const back = roundFromLive(live, byId);
      const land = landingOf(live);
      if (!back || !land) { clearLive(); paintResume(); return; }
      if (win.history.state?.sh !== 'play') win.history.pushState({ sh: 'play' }, '');
      R = { s: live.skill, key: live.key, q: back.q, i: land.index, notes: back.notes.slice(), said: back.notes.map((n, i) => (n === null ? null : songWord(back.q[i], n))), val: '', miss: 0, first: '', lock: false, phrase: null, restoring: true };
      show('play');
      ask();
      delete R.restoring;
      saveLive();
      $('#x').focus({ preventScroll: true });
    }

    // ---------- a round ----------
    function start(skill) {
      stop();
      const key = `${selectedGrade}:${skill}`;
      const hist = Array.isArray(store.hist[key]) ? store.hist[key] : [];
      const all = poolForSkill(skill);
      const open = gateItemsOrAll(all, hist, all);
      const q = pickRound(open);
      if (!q.length) return;
      if (win.history.state?.sh !== 'play') win.history.pushState({ sh: 'play' }, '');
      store.last[selectedGrade] = skill;
      save();
      R = { s: skill, key, q, i: 0, notes: [], said: [], val: '', miss: 0, first: '', lock: false, phrase: null };
      saveLive();
      show('play');
      ask();
      $('#x').focus({ preventScroll: true });
    }
    function paintStaff(fresh) {
      const el = $('#staff');
      el.setAttribute('aria-label', `${R.notes.filter((n) => n != null).length} צלילים בשיר, שאלה ${Math.min(R.i + 1, ROUND)} מתוך ${ROUND}`);
      el.innerHTML = Array.from({ length: ROUND }, (_, i) => {
        const x = 6 + i * 12, n = R.notes[i];
        if (n === undefined) return `<span class="slot ${i === R.i ? 'now' : ''}" style="right:${x}%"></span>`;
        if (n === null) return `<svg class="rest" viewBox="0 0 26 40" aria-hidden="true" style="right:${x - 2}%;top:12px"><path d="M8 6l9 10-7 8 9 9q-9-3-8 5" stroke-width="3.5"/></svg>`;
        return `<svg class="${fresh && i === R.i ? 'new' : ''}" viewBox="6 8 46 62" aria-hidden="true" style="right:${x - 2}%;top:${28 - KEY.indexOf(n) * 3.3}px">${ART.note}</svg>`;
      }).join('');
    }
    function ask() {
      const it = R.q[R.i], speak = !!prefs().speak;
      Object.assign(R, { val: '', miss: 0, first: '', lock: false, by: wayToAnswer(it) });
      silence();
      paintStaff();
      // "(1=🥁, 2=🔔)" is for the digit keys. Where the beats put the signs themselves on buttons, it is not needed.
      const signs = win.MM_BEAT_STEPS && win.MM_BEAT_STEPS.said(it) !== it.answer;
      const p = promptHtml(signs ? it.prompt.replace(/\s*\(1=[^)]*\)/, '') : it.prompt, svg);
      $('#card').className = 'card';
      $('#card').innerHTML = `<span class="who">${svg(artOf(R.s))}</span><span class="topic">${esc(nameOf(R.s))}</span><p class="q ${p.sum ? 'sum' : it.prompt.length > 70 ? 'long' : ''}" aria-live="polite">${p.html}</p>${p.note ? `<p class="note">${p.note}</p>` : ''}<p class="tips"><button type="button" class="tip">רמז</button>${speak ? '<button type="button" class="say">להקריא</button>' : ''}</p>`;
      $('.tip').onclick = () => tell(it.hint);
      if (speak) {
        $('.say').onclick = () => speakHebrew(it.prompt);
        if (!quiet()) speakHebrew(it.prompt);
      }
      paintAnswer();
      saveLive();
      // Grade א׳: the beats of the question itself, in its card (BeatStepsPad.js). The exercise's own music stays under it.
      const beats = !!win.MM_BEAT_STEPS?.mount($('#card'), it, { round: R.q, at: R.i });
      paintMusic(it, beats);
      win.scrollTo(0, 0);
      $('#card').querySelectorAll('.rowi svg').forEach((e, i) => { later(() => { e.classList.add('hit'); if (!it.hear) beat(); }, 450 + i * 330); });
    }
    // The exercise's own music, the way the practice page puts it on the screen, open from the start.
    function paintMusic(it, beats) {
      if (typeof renderWidget !== 'function') { $('#music').hidden = true; return; }
      setNumberPlay('shNumberPlay', it);
      setMusicWay('shWay', it);
      renderWidget('shWidget', it, 'shAnswer');
      part('shMusic').classList.toggle('pic', !!it.widget);
      $('#music').hidden = ![...part('shMusic').children].some((e) => !e.classList.contains('hidden'));
      if (!beats) maybeHear(it);
    }
    function paintAnswer() {
      const { by, options, marks } = R.by;
      $('#dock').className = `dock by-${by}`;
      field.hidden = by !== 'text';
      field.value = '';
      field.disabled = false;
      $('#out').textContent = '';
      $('#out').className = '';
      $('#out').hidden = by === 'text';
      $('#del').hidden = by !== 'keys';
      $('#keys').hidden = by !== 'keys';
      $('#marks').hidden = by !== 'keys' || !marks.length;
      $('#options').hidden = by !== 'options';
      $('#marks').innerHTML = (marks || []).map((m) => `<button type="button">${m}</button>`).join('');
      $('#marks').querySelectorAll('button').forEach((b) => { b.onclick = () => add(b.textContent.length > 1 ? ` ${b.textContent}${b.textContent === 'ו־' ? '' : ' '}` : b.textContent); });
      $('#options').innerHTML = (options || []).map((o) => `<button type="button">${esc(o)}</button>`).join('');
      $('#options').querySelectorAll('button').forEach((b, i) => { b.onclick = () => { if (!R || R.lock) return; tone(KEY[i]); put(options[i]); check(); }; });
      $('#chk').textContent = 'בדיקה';
      $('#chk').hidden = by === 'options';
      $('#chk').disabled = true;
      tell('');
    }
    // The answer so far. The pictures of the page read it, and can fill it, in the same field.
    function put(value) {
      R.val = String(value);
      field.value = R.val;
      $('#out').textContent = R.val;
      $('#chk').disabled = !R.val.trim();
    }
    function take() { if (R && !R.lock && !$('#play').hidden && field.value !== R.val) put(field.value); }
    function tell(html, kind) {
      $('#hint').className = `hint ${kind || ''}`;
      $('#hint').hidden = !html;
      $('#hint').innerHTML = html ? (typeof mathHtml === 'function' && !kind ? mathHtml(html) : html) : '';
    }
    function add(text) {
      if (!R || R.lock || (R.val + text).length > MAX_ANSWER) return;
      put((R.val === '0' && /^\d$/.test(text) ? '' : R.val) + text);
    }
    function press(n) {
      if (!R || R.lock || R.by.by !== 'keys') return;
      const b = $(`.key[data-n="${n}"]`);
      b.classList.add('dn');
      setTimeout(() => b.classList.remove('dn'), 110);
      tone(n);
      add(String(n));
    }
    function erase() {
      if (!R || R.lock) return;
      put(R.val.replace(/(?: שארית | ו־|.)$/, ''));
    }
    // One line per question in the teacher report, by the first answer: a second try is help, not a hit.
    function record(it, given, correct) {
      store.hist[R.key] = [...(Array.isArray(store.hist[R.key]) ? store.hist[R.key] : []), { id: it.id, correct }].slice(-HISTORY_MAX);
      save();
      logTeacherItem({ kind: 'song', skill: skillHe(it.skill), prompt: it.prompt, answer: it.answer, given, correct });
      const streak = MM_MASTERY_STREAK.recordAnswer(it.skill, correct, { instrument: MM_MASTERY_STREAK.instrumentFor(it.skill), audio: false });
      if (streak.unlocked) { R.phrase = streak.phrase; paintMySong(streak.phrase); }
      setlistNote(correct, it.skill, false, it);
      if (correct) recordCorrect();
    }
    // The practice page's own explanation: of this item, and of this mistake.
    const explain = (it, given, right) => String((typeof answerHint === 'function' && answerHint(it, given, right)) || it.hint || '');
    const math = (t) => (typeof mathHtml === 'function' ? mathHtml(t) : esc(t));
    function check() {
      if (!R || R.lock || !R.val.trim()) return;
      const it = R.q[R.i], card = $('#card');
      const right = typeof answerOk === 'function' ? answerOk(it, R.val) : isCorrect(R.val, it.answer);
      if (R.miss === 0) { R.first = R.val; record(it, R.val, right); }
      silence();
      win.MM_BEAT_STEPS?.answered(right);
      if (right) {
        const n = noteOf(R.val);
        card.classList.add('ok');
        R.notes[R.i] = n;
        R.said[R.i] = songWord(it, n);
        tone(n, 0, 1.1);
        tone(n === 0 ? 8 : Math.min(9, n + 2), 0.12, 1);
        settle(it, R.val, true);
        paintStaff(true);
        return;
      }
      R.miss++;
      card.classList.remove('no');
      void card.offsetWidth;
      card.classList.add('no');
      if (R.miss < 2 && R.by.options?.length !== 2) {
        // The first help is musical: the notes that are missing, or the exercise once more.
        if (win.MM_BEAT_STEPS?.help()) { put(''); tell(''); return; }
        const given = R.val, np = part('shNumberPlay')?._np;
        put('');
        tell(`<strong>כמעט! 🎵</strong> ${math(explain(it, given, false))}`, 'try');
        if (!np?.showMissing?.(given, { quiet: quiet(), answer: it.answer }) && typeof maybeHear === 'function') maybeHear(it);
        return;
      }
      R.notes[R.i] = null;
      settle(it, R.val, false);
    }
    // The bar the child just built: the last digit, or how long the word is.
    function noteOf(value) {
      const d = String(value).match(/\d/g);
      return d ? Number(d[d.length - 1]) : String(value).length % 10;
    }
    // After an answer: the same words the practice page uses, the picture with its answer, and «הבא».
    // It waits for the child: there is something to read here.
    function settle(it, given, right) {
      R.lock = true;
      field.disabled = true;
      $('#out').textContent = right ? R.val : it.answer;
      $('#out').className = right ? 'good' : '';
      $('#out').hidden = false;
      field.hidden = true;
      $('#dock').classList.add('done');
      tell(`<strong>${right ? 'נכון! 🎵' : 'לא נורא.'}</strong> <span>${math(explain(it, given, right)).replace(/\.$/, '')}. התשובה: <b>${math(String(it.answer))}</b></span>${typeof musicSourceHtml === 'function' ? musicSourceHtml(it) : ''}`, right ? 'yes' : 'was');
      // The same exercise in plain notation, whole.
      const sum = $('.q.sum');
      if (sum && /[?☐□]/.test(it.prompt)) sum.innerHTML = promptHtml(it.prompt, svg).html.replace(/[?☐□]/, () => `<b>${esc(it.answer)}</b>`);
      if (typeof revealWidget === 'function') revealWidget('shWidget');
      $('#del').hidden = true;
      $('#chk').hidden = false;
      $('#chk').disabled = false;
      $('#chk').textContent = R.i < ROUND - 1 ? 'הבא' : 'סיום';
      $('#chk').focus({ preventScroll: true });
      saveLive();
    }
    function next() {
      timers.forEach(clearTimeout);
      timers.clear();
      advance();
    }
    function advance() {
      R.i++;
      if (R.i < ROUND) ask();
      else finish();
    }

    // ---------- the finished song ----------
    function finish() {
      const n = R.notes.filter((x) => x !== null).length, skill = R.s;
      endTeacherSession();
      clearLive();
      store.got[R.key] = Math.max(n, got(skill));
      save();
      $('#end').innerHTML = `<svg class="endbird" viewBox="10 0 224 216" aria-hidden="true">${ART.bird}</svg><h1 tabindex="-1">${n ? 'השיר שלך מוכן!' : 'נגמר הסיבוב'}</h1><p>${n === ROUND ? 'שמונה צלילים מתוך שמונה.' : `${n} צלילים מתוך ${ROUND}.`}</p>${R.phrase ? `<p class="fresh">משפט חדש נכנס ל„השיר שלי”: ${esc(R.phrase.name)}</p>` : ''}<div class="song" aria-hidden="true">${R.notes.map((x, i) => (x === null ? '<i class="rest">·</i>' : `<i style="--h:${34 + KEY.indexOf(x) * 6.6}%;--c:${COL[x]};--t:${ink(x)}"${String(R.said[i]).length > 2 ? ' class="wide"' : ''}>${R.said[i]}</i>`)).join('')}</div><div class="endb"><button type="button" class="a" id="again">לשמוע שוב</button><button type="button" class="b" id="round">עוד סיבוב</button><button type="button" class="b" id="out2">לכל הכלים</button></div>`;
      $('#again').onclick = song;
      $('#round').onclick = () => start(skill);
      $('#out2').onclick = leave;
      show('end');
      $('#end h1').focus({ preventScroll: true });
      later(song, 500);
    }
    function song() {
      timers.forEach(clearTimeout);
      timers.clear();
      hush();
      const bars = [...shadow.querySelectorAll('.song i')];
      bars.forEach((b) => b.classList.remove('on'));
      R.notes.forEach((x, i) => {
        const t = i * 0.34 + (i >= 4 ? 0.1 : 0);
        if (x !== null) tone(x, t, 0.9);
        if (i % 2 === 0) beat(t);
        later(() => { bars[i].classList.add('on'); later(() => bars[i].classList.remove('on'), 240); }, t * 1000);
      });
    }

    // ---------- wiring ----------
    KIND_HE.song = 'שיר של שמונה';
    const tabName = (tab) => (part(`tab-${tab}`)?.textContent || '').replace(/^\P{L}+/u, '');
    $('#areas').innerHTML = AREAS.map(([tab, art, sub]) => `<li><button type="button" class="tile" data-area="${tab}">${svg(art)}<span><b>${esc(tabName(tab))}</b><small>${sub}</small></span></button></li>`).join('');
    shadow.querySelectorAll('[data-area]').forEach((b) => { b.onclick = () => goTo(b.dataset.area); });
    $('#games').innerHTML = GAMES.filter(([id]) => part(id)).map(([id, art], i) => `<li><button type="button" class="game" data-game="${id}" style="--n:${NICHE[i % NICHE.length][0]};--nd:${NICHE[i % NICHE.length][1]}"><span class="box">${svg(art)}</span><b>${esc(part(id).getAttribute('aria-label'))}</b></button></li>`).join('');
    shadow.querySelectorAll('[data-game]').forEach((b) => { b.onclick = () => goTo('musicGames', b.dataset.game); });
    AREAS.forEach(([tab]) => { part(`tab-${tab}`)?.addEventListener('click', (e) => { if (onHome() && e?.isTrusted) goTo(tab); }); });
    doc.addEventListener('click', follow);
    ['click', 'pointerup', 'keyup', 'input'].forEach((type) => { doc.addEventListener(type, () => { setTimeout(take, 0); }); });
    // The access bar puts itself first on the page once the page is read. Here the bird comes first.
    doc.addEventListener('DOMContentLoaded', () => { const bar = part('mm-access'); if (bar) doc.body.insertBefore(bar, host.nextSibling); });
    $('#heroArt').innerHTML = `<circle cx="268" cy="104" r="50" fill="#f6b92b"/><path d="M0 236 Q70 204 150 226 T360 214V300H0Z" fill="#0a6672"/><path d="M0 262 Q120 238 360 256V300H0Z" fill="#084f59"/><g transform="translate(74 54) scale(.98)">${ART.bird}</g>${[[34, 120, 0.72, -14, '#fffaf4'], [58, 60, 0.56, 10, '#f6b92b'], [300, 150, 0.6, 12, '#fffaf4'], [8, 176, 0.44, -6, '#f2a93b']].map(([x, y, s, r, c]) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${r})" fill="${c}">${ART.note}</g>`).join('')}`;
    $('#menu').innerHTML = `<header class="bar"><h1 tabindex="-1">כל האפשרויות</h1><button type="button" id="mx" class="ic" aria-label="חזרה לדף הבית">✕</button></header><div class="mwrap">${PLACES.map((g, i) => `<h2>${g.group}</h2><div class="tiles">${g.items.map((it, j) => `<button type="button" class="tile" data-place="${i}.${j}">${svg(it.art)}<span><b>${it.name}</b><small>${it.sub}</small></span></button>`).join('')}</div>`).join('')}<h2>הגדרות</h2><div class="sets">${SETTINGS.map(([k, name]) => `<button type="button" data-set="${k}">${name}</button>`).join('')}</div><h2>עוד דפים</h2><nav class="links" aria-label="עוד דפים">${PAGES.map(([href, name]) => `<a href="${href}">${name}</a>`).join('')}</nav></div>`;
    shadow.querySelectorAll('[data-place]').forEach((b) => { b.onclick = () => { const [i, j] = b.dataset.place.split('.'); openPlace(PLACES[i].items[j], true); }; });
    shadow.querySelectorAll('[data-set]').forEach((b) => { b.onclick = () => flip(b.dataset.set); });
    shadow.querySelectorAll('.btns [data-tab]').forEach((b) => { b.onclick = () => goTo(b.dataset.tab, b.dataset.at); });
    const toMenu = () => { win.history.pushState({ sh: 'menu' }, ''); openMenu(); };
    $('#more').onclick = toMenu;
    $('#all').onclick = toMenu;
    $('#mx').onclick = leave;
    $('#snd').onclick = () => { flip('quiet'); tone(5); };
    $('#big').onclick = () => { if (!prefs().large && doc.body.classList.contains('text-large')) doc.getElementById('btn-toggle-font')?.click(); else flip('large'); paintSettings(); };
    $('#x').onclick = leave;
    $('#resumeGo').onclick = restoreLive;
    $('#resumeNew').onclick = () => { clearLive(); paintResume(); };
    $('#keys').innerHTML = `${KEY.map((n, i) => `<button type="button" class="key" data-n="${n}" style="--c:${COL[n]};--t:${ink(n)};--h:${i < 5 ? 74 - i * 2 : 64 - (i - 5) * 2}px">${n}</button>`).join('')}`;
    $('#keys').querySelectorAll('.key').forEach((b) => { b.onclick = () => press(Number(b.dataset.n)); });
    $('#chk').onclick = () => { if (R?.lock) next(); else check(); };
    $('#del').onclick = erase;
    // The practice page listens to the same keys for its instruments; here they are digits.
    win.addEventListener('keydown', (e) => {
      if (!isOpen() || onHome()) return;
      e.stopPropagation();
      if ($('#play').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      const at = e.composedPath()[0], typing = at === field;
      if (typing && !/^(Enter|Escape)$/.test(e.key)) return;
      if (/^\d$/.test(e.key)) press(Number(e.key));
      else if (e.key === 'Backspace') erase();
      else if (/^[/.:%]$/.test(e.key) && R?.by.marks?.includes(e.key)) add(e.key);
      else if (e.key === 'Enter' && at.tagName !== 'BUTTON') { if (R?.lock) next(); else check(); }
      else if (e.key === 'Escape') leave();
    }, true);
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) hush(); });

    const back = doc.createElement('button');
    back.type = 'button';
    back.id = 'shBack';
    back.className = 'sh-back no-print';
    back.textContent = '♫ לדף הבית';
    back.onclick = () => {
      stopItemMusic();
      win.history.pushState(null, '', win.location.pathname);
      openHome(true);
    };
    const main = doc.getElementById('main');
    main.insertBefore(back, main.firstChild);

    // A reload in the middle of a round opens home, so its old state goes too.
    // Coming back from a page that the options screen links to opens the options screen.
    const toOptions = isOpen() && win.history.state?.sh === 'menu';
    if (isOpen() && !toOptions) win.history.replaceState(null, '');
    paintHome();
    doc.documentElement.classList.remove('sh-solo');
    if (toOptions) openMenu();
    showNamedTab();
    api.mounted = true;
    return true;
  }

  const api = { ROUND, AREAS, GAMES, PLACES, PAGES, SETTINGS, INSTRUMENT_KEYS: KEY, optionsOf, wayToAnswer, skillsOf, pickRound, cleanStore, liveFromRound, cleanLive, roundFromLive, landingOf, SESSION_TTL_MS, promptHtml, mount, mounted: false };
  return api;
});
