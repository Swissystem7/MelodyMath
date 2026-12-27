// MelodyMath — the song home: the screen that opens the app.
//
// A shelf of instruments, one per skill of the chosen grade. Eight questions
// from the app's own bank build one song. This file owns the screens; the
// questions, the grade, the times-table gate, the sensory settings, the
// teacher report and "my song" all stay in the modules that already own them.
//
// Everything else in the product keeps its place in the practice page of
// index.html. The "עוד" screen opens each part of it directly.
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.MM_SONG_HOME = api;
    if (root.document) api.mount(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const STORE_KEY = 'mm-song-v1';
  const ROUND = 8;
  const MIN_POOL = 5;
  const HISTORY_MAX = 60;
  const GRADE_LETTERS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];
  // Prompts drawn with pictures this screen does not have, or whose text is the exercise itself.
  const NEEDS_PICTURE = /[👏✋⭐🌙🔴🔵🔺🟢🟥🟩🟦]|דגם|סדרה|\(1=/u;
  const OTHER_KIND = /worked|pattern/;

  // The keypad has digits only: a whole, non-negative answer and no picture to work on.
  function fits(item) {
    if (!item || item.widget || item.noMusic || item.tolerance != null) return false;
    if (item.kind && OTHER_KIND.test(item.kind)) return false;
    if (!Number.isInteger(item.answer) || item.answer < 0 || item.answer > 999999) return false;
    return !NEEDS_PICTURE.test(String(item.prompt));
  }

  // The skills of a grade that can fill a round, in the order of the bank.
  function skillsOf(items) {
    const n = new Map();
    items.filter(fits).forEach((it) => { n.set(it.skill, (n.get(it.skill) || 0) + 1); });
    return [...n].filter(([, count]) => count >= MIN_POOL).map(([skill]) => skill);
  }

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
    const at = (level) => shuffled(pool.filter((it) => (it.level || 1) === level), rnd);
    const levels = [at(1), at(2), at(3)];
    const out = [...levels[0].splice(0, 4), ...levels[1].splice(0, 3), ...levels[2].splice(0, 1)];
    const rest = levels.flat();
    while (out.length < ROUND && rest.length) out.push(rest.shift());
    out.sort((a, b) => (a.level || 1) - (b.level || 1));
    while (out.length < ROUND) out.push(pool[Math.floor(rnd() * pool.length)]);
    return out;
  }

  function cleanStore(raw) {
    const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const map = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    return { got: map(src.got), last: map(src.last), hist: map(src.hist) };
  }

  // ---------- the rest of the app, reached from here ----------
  // tab: a tab of the practice page. at: the part to scroll to. press: a button to press there.
  const PLACES = [
    { group: 'עוד דרכים לתרגל', items: [
      { art: 'xylo', name: 'אבחון ותרגול עם ציורים', sub: 'גם שברים, ישר מספרים ושאלות עם תמונה', tab: 'remediation', at: 'rmStart' },
      { art: 'piano', name: 'שיעורים מודרכים', sub: 'מבינים את הרעיון לפני שמתרגלים', tab: 'lessons', at: 'lessonsGrid' },
      { art: 'tamb', name: 'משחקי מוזיקה', sub: 'מנגנים יחד, צייד התווים, לוח הכפל כשיר', tab: 'musicGames' },
      { art: 'drum', name: 'מסע הנקודות', sub: 'לומדים דרך משחק', tab: 'remediation', at: 'plCard' },
      { art: 'metro', name: 'על הפַּעֲמָה', sub: 'עונים לפי הקצב', tab: 'beatMode', at: 'beatGate' },
      { art: 'trumpet', name: 'צלילים וטמפו', sub: 'שברים מוזיקליים ויחסים בין צלילים', tab: 'practice', at: 'start' },
      { art: 'pan', name: 'מעבדה', sub: 'מקצב וצליל לנגן בהם חופשי', tab: 'playground' },
      { art: 'guitar', name: 'השיר שלי', sub: 'המשפטים שפתחתם ב־5 נכונות ברצף', tab: 'remediation', at: 'mySong' },
      { art: 'bell', name: 'היעד שלי להיום', sub: 'כמה תשובות נכונות להיום', tab: 'remediation', at: 'setlistGoal' },
    ] },
    { group: 'למורים ולהורים', items: [
      { art: 'tamb', name: 'מצב כיתה', sub: 'מפגש קצר על המסך, תלמיד אחרי תלמיד', tab: 'classMode', at: 'classGate' },
      { art: 'acc', name: 'דוח מורה', sub: 'לוח כיתה, מכתב להורים, דפי עבודה, תעודה', tab: 'teacherReport' },
      { art: 'flute', name: 'שם תלמיד וקוד כיתה', sub: 'כדי שהתרגול יירשם בדוח המורה', tab: 'remediation', at: 'whoBar' },
      { art: 'triangle', name: 'קוד QR והעברה בין מכשירים', sub: 'שיתוף, ייצוא וייבוא', tab: 'remediation', press: 'qrShareBtn' },
      { art: 'metro', name: 'מקצב ולוח חכם', sub: 'נקישה לקצב והקרנה בכיתה', tab: 'remediation', at: 'metroBar' },
    ] },
  ];
  const PAGES = [
    ['program.html', 'תוכנית הלימודים'], ['curriculum.html', 'מה מכוסה בכל כיתה'], ['check.html', 'בדיקה לפני ואחרי יחידה'],
    ['pilot/index.html', 'הדגמה למורים'], ['offer.html', 'ניסוי בכיתה שלכם'], ['frequency.html', 'מעבדת תדרים'],
    ['functions.html', 'שומעים פונקציה'], ['landing.html', 'אודות'], ['privacy.html', 'פרטיות'],
  ];
  const SETTINGS = [['quiet', 'שקט'], ['large', 'אות גדולה'], ['contrast', 'ניגודיות גבוהה'], ['speak', 'הקראה'], ['wait', 'המתנה ארוכה']];

  const SHELL = `<div class="sh" lang="he" dir="rtl">
<section id="home">
  <header class="bar"><a class="brand" href="./" dir="ltr">MelodyMath</a><div class="acts"><button type="button" id="more" class="ic">עוד</button><button type="button" id="snd" class="ic"></button><button type="button" id="big" class="ic" aria-label="אותיות גדולות">א<i>א</i></button></div></header>
  <div class="wall" role="main">
    <div class="intro">
      <div class="say"><h1 tabindex="-1">מה מנגנים היום?</h1><p>כל תשובה נכונה מוסיפה צליל. שמונה תשובות, ויש לך שיר.</p>
        <div class="grades" role="group" aria-label="כיתה"><span aria-hidden="true">כיתה</span><div id="grades"></div></div></div>
      <button type="button" class="hero" id="go"><span class="arch"><svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" id="heroArt"></svg></span><span class="cta"><b id="goT"></b><small id="goS"></small><i aria-hidden="true"></i></span></button>
    </div>
    <h2 class="shelfT" id="shelfT"></h2>
    <ul id="niches" class="niches"></ul>
  </div>
  <footer class="adult"><div><h2>למורים ולהורים</h2><p>בלי הרשמה ובלי חשבון. ההתקדמות נשמרת רק במכשיר הזה.</p><p class="say2" id="who"></p></div>
    <div class="btns"><button type="button" data-tab="classMode" data-at="classGate">מצב כיתה</button><button type="button" data-tab="teacherReport">דוח מורה</button><button type="button" class="all" id="all">כל האפשרויות</button></div>
    <nav aria-label="מידע למבוגרים"><a href="curriculum.html">מה מכוסה בכל כיתה</a><a href="offer.html">ניסוי בכיתה שלכם</a><a href="privacy.html">פרטיות</a></nav></footer>
</section>
<section id="menu" hidden></section>
<section id="play" hidden aria-label="תרגול">
  <header class="pbar"><button type="button" id="x" class="ic" aria-label="יציאה מהתרגול">✕</button><div class="staff" id="staff" role="img"></div></header>
  <div class="scene"><div class="card" id="card"></div></div>
  <div class="keys" id="keys" dir="ltr" role="group" aria-label="מקשי ספרות"></div>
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
    const text = String(prompt).replace(/\s*\(כתבו בלי פסיק\)/, '');
    if (/^[\d\s+−\-×:=?.,/()□☐_]+$/.test(text)) return { sum: true, html: esc(text.replace(/=\s*\?\s*$/, '=')) };
    if (/🥁|🔔|🎺/u.test(text)) {
      return { sum: false, html: esc(text)
        .replace(/((?:🥁|🔔|🎺)\s*)+/gu, (m) => `<span class="rowi">${(m.match(/🥁|🔔|🎺/gu) || []).map((e) => svg(EMOJI[e])).join('')}</span>`)
        .replace(/<\/span>\s*— /g, '</span>') };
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
    shadow.innerHTML = `<link rel="stylesheet" href="src/components/songHome.css">${SHELL}`;
    doc.body.insertBefore(host, doc.body.firstChild);
    const page = shadow.querySelector('.sh');
    page.style.visibility = 'hidden';
    const reveal = () => { page.style.visibility = ''; };
    shadow.querySelector('link').addEventListener('load', reveal);
    shadow.querySelector('link').addEventListener('error', reveal);

    const $ = (s, r) => (r || shadow).querySelector(s);
    const svg = (k) => `<svg viewBox="0 0 120 120" aria-hidden="true">${ART[k]}</svg>`;
    const artOf = (skill) => (INSTR[skill] || INSTR.counting)[0];
    const nameOf = (skill) => skillHe(skill).split(' — ')[0];
    const screens = ['home', 'menu', 'play', 'end'];
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    let R = null;

    let store = cleanStore(null);
    try { store = cleanStore(JSON.parse(win.localStorage.getItem(STORE_KEY) || '{}')); } catch (e) { /* private mode */ }
    const save = () => { try { win.localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* private mode */ } };
    const got = (skill) => Number(store.got[`${selectedGrade}:${skill}`]) || 0;

    // ---------- settings: the same ones the practice page uses ----------
    const prefs = () => (typeof loadAccess === 'function' ? loadAccess() : {});
    const quiet = () => !!(prefs().quiet || win.__mmAudioMuted);
    function flip(key) {
      if (key === 'quiet' && win.__mmAudioMuted) doc.getElementById('btn-toggle-mute')?.click();
      else {
        const next = toggleAccess(key);
        applyAccessToDocument(next, doc);
        doc.querySelector(`#mm-access [data-acc="${key}"]`)?.setAttribute('aria-pressed', String(!!next[key]));
        if (key === 'speak' && !next.speak && typeof cancelSpeech === 'function') cancelSpeech();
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
      if (quiet() || typeof getSharedAudioContext !== 'function') return null;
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
      win.scrollTo(0, 0);
    }
    function stop() {
      timers.forEach(clearTimeout);
      timers.clear();
      hush();
      if (typeof cancelSpeech === 'function') cancelSpeech();
      if (R && typeof endTeacherSession === 'function') endTeacherSession();
      R = null;
    }
    const isOpen = () => doc.documentElement.classList.contains('sh-open');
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
      doc.documentElement.classList.remove('sh-open');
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
    function showTab(id) {
      const tab = doc.getElementById(`tab-${id}`);
      if (tab) tab.click();
    }
    // Back and forward: the address decides between the two pages, the state between our screens.
    win.addEventListener('popstate', (e) => {
      if (!boot.opensHome(win.location)) {
        if (isOpen()) {
          stop();
          doc.documentElement.classList.remove('sh-open');
          const m = /^#tab-(\w+)$/.exec(win.location.hash);
          if (m && m[1] !== 'teacherReport') showTab(m[1]);
        }
        return;
      }
      if (e.state && e.state.sh === 'menu') openMenu();
      else openHome(true);
    });
    function leave() {
      if (win.history.state && win.history.state.sh === 'play') win.history.back();
      else openHome(true);
    }

    // ---------- home ----------
    function paintHome() {
      const items = itemsForGrade(selectedGrade);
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
      const name = typeof who !== 'undefined' && who && who.name;
      $('#who').innerHTML = name
        ? `התרגול נרשם בדוח של <b>${esc(name)}</b>. <button type="button">להחליף תלמיד</button>`
        : 'רוצים לראות את התרגול בדוח המורה? <button type="button">לבחור שם תלמיד</button>';
      $('#who button').onclick = () => openPlace({ tab: 'remediation', at: 'whoBar' });
      paintSettings();
    }

    // ---------- a round ----------
    function start(skill) {
      stop();
      const key = `${selectedGrade}:${skill}`;
      const hist = Array.isArray(store.hist[key]) ? store.hist[key] : [];
      const all = poolForSkill(skill).filter(fits);
      const open = typeof gateItemsOrAll === 'function' ? gateItemsOrAll(all, hist, all) : all;
      const q = pickRound(open);
      if (!q.length) return;
      if (!win.history.state || win.history.state.sh !== 'play') win.history.pushState({ sh: 'play' }, '');
      store.last[selectedGrade] = skill;
      save();
      R = { s: skill, key, q, i: 0, notes: [], val: '', miss: 0, first: '', lock: false, phrase: null };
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
      R.val = '';
      R.miss = 0;
      R.first = '';
      R.lock = false;
      paintStaff();
      const p = promptHtml(it.prompt, svg);
      $('#card').className = 'card';
      $('#card').innerHTML = `<span class="who">${svg(artOf(R.s))}</span><span class="topic">${esc(nameOf(R.s))}</span><p class="q ${p.sum ? 'sum' : it.prompt.length > 70 ? 'long' : ''}" aria-live="polite">${p.html}</p><div class="ans"><output id="out" aria-live="polite" aria-label="התשובה שלך"></output></div><p class="hint" id="hint" role="status"><button type="button" class="tip">רמז</button>${speak ? '<button type="button" class="say">להקריא</button>' : ''}</p>`;
      $('.tip').onclick = hint;
      if (speak) {
        $('.say').onclick = () => speakHebrew(it.prompt);
        if (!quiet()) speakHebrew(it.prompt);
      }
      $('#chk').disabled = true;
      $('#card').querySelectorAll('.rowi svg').forEach((e, i) => { later(() => { e.classList.add('hit'); beat(); }, 450 + i * 330); });
    }
    function hint() { $('#hint').textContent = R.q[R.i].hint; }
    function press(n) {
      if (!R || R.lock) return;
      const b = $(`.key[data-n="${n}"]`);
      b.classList.add('dn');
      setTimeout(() => b.classList.remove('dn'), 110);
      tone(n);
      if (R.val.length < 6) R.val = (R.val === '0' ? '' : R.val) + n;
      $('#out').textContent = R.val;
      $('#chk').disabled = false;
    }
    function erase() {
      if (!R || R.lock) return;
      R.val = R.val.slice(0, -1);
      $('#out').textContent = R.val;
      $('#chk').disabled = !R.val;
    }
    // One line per question in the teacher report, by the first answer: a second try is help, not a hit.
    function record(it, given, correct) {
      store.hist[R.key] = [...(Array.isArray(store.hist[R.key]) ? store.hist[R.key] : []), { id: it.id, correct }].slice(-HISTORY_MAX);
      save();
      if (typeof logTeacherItem === 'function') logTeacherItem({ kind: 'song', skill: skillHe(it.skill), prompt: it.prompt, answer: it.answer, given, correct });
      if (typeof MM_MASTERY_STREAK !== 'undefined') {
        const r = MM_MASTERY_STREAK.recordAnswer(it.skill, correct, { instrument: MM_MASTERY_STREAK.instrumentFor(it.skill), audio: false });
        if (r.unlocked) { R.phrase = r.phrase; paintMySong(r.phrase); }
      }
      if (typeof setlistNote === 'function') setlistNote(correct, it.skill, false, it);
      if (correct && typeof recordCorrect === 'function') recordCorrect();
    }
    function check() {
      if (!R || !R.val || R.lock) return;
      const it = R.q[R.i], card = $('#card'), right = isCorrect(R.val, it.answer), slow = prefs().wait ? 2 : 1;
      if (R.miss === 0) { R.first = R.val; record(it, R.val, right); }
      if (right) {
        const n = Number(R.val.slice(-1));
        R.lock = true;
        $('#out').className = 'good';
        card.classList.add('ok');
        R.notes[R.i] = n;
        paintStaff(true);
        tone(n, 0, 1.1);
        tone(n === 0 ? 8 : Math.min(9, n + 2), 0.12, 1);
        $('#hint').textContent = 'נכון! צליל חדש בשיר.';
        $('#hint').classList.add('yes');
        later(advance, 1150 * slow);
        return;
      }
      R.miss++;
      card.classList.remove('no');
      void card.offsetWidth;
      card.classList.add('no');
      if (R.miss < 2) {
        R.val = '';
        $('#out').textContent = '';
        $('#chk').disabled = true;
        hint();
        return;
      }
      R.lock = true;
      R.notes[R.i] = null;
      $('#out').textContent = it.answer;
      $('#hint').textContent = `התשובה היא ${it.answer}. ממשיכים.`;
      later(advance, 2300 * slow);
    }
    function advance() {
      if (!R) return;
      R.i++;
      if (R.i < ROUND) ask();
      else finish();
    }

    // ---------- the finished song ----------
    function finish() {
      const n = R.notes.filter((x) => x !== null).length, skill = R.s;
      if (typeof endTeacherSession === 'function') endTeacherSession();
      store.got[R.key] = Math.max(n, got(skill));
      save();
      $('#end').innerHTML = `<svg class="endbird" viewBox="10 0 224 216" aria-hidden="true">${ART.bird}</svg><h1 tabindex="-1">${n ? 'השיר שלך מוכן!' : 'נגמר הסיבוב'}</h1><p>${n === ROUND ? 'שמונה צלילים מתוך שמונה.' : `${n} צלילים מתוך ${ROUND}.`}</p>${R.phrase ? `<p class="fresh">משפט חדש נכנס ל„השיר שלי”: ${esc(R.phrase.name)}</p>` : ''}<div class="song" aria-hidden="true">${R.notes.map((x) => (x === null ? '<i class="rest">·</i>' : `<i style="--h:${34 + KEY.indexOf(x) * 6.6}%;--c:${COL[x]};--t:${ink(x)}">${x}</i>`)).join('')}</div><div class="endb"><button type="button" class="a" id="again">לשמוע שוב</button><button type="button" class="b" id="round">עוד סיבוב</button><button type="button" class="b" id="out2">לכל הכלים</button></div>`;
      $('#again').onclick = song;
      $('#round').onclick = () => start(skill);
      $('#out2').onclick = leave;
      show('end');
      $('#end h1').focus({ preventScroll: true });
      later(song, 500);
    }
    function song() {
      if (!R) return;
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
    if (typeof KIND_HE !== 'undefined') KIND_HE.song = 'שיר של שמונה';
    $('#heroArt').innerHTML = `<circle cx="268" cy="104" r="50" fill="#f6b92b"/><path d="M0 236 Q70 204 150 226 T360 214V300H0Z" fill="#0a6672"/><path d="M0 262 Q120 238 360 256V300H0Z" fill="#084f59"/><g transform="translate(74 54) scale(.98)">${ART.bird}</g>${[[34, 120, 0.72, -14, '#fffaf4'], [58, 60, 0.56, 10, '#f6b92b'], [300, 150, 0.6, 12, '#fffaf4'], [8, 176, 0.44, -6, '#f2a93b']].map(([x, y, s, r, c]) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${r})" fill="${c}">${ART.note}</g>`).join('')}`;
    $('#menu').innerHTML = `<header class="bar"><h1 tabindex="-1">כל האפשרויות</h1><button type="button" id="mx" class="ic" aria-label="חזרה לדף הבית">✕</button></header><div class="mwrap">${PLACES.map((g, i) => `<h2>${g.group}</h2><div class="tiles">${g.items.map((it, j) => `<button type="button" class="tile" data-place="${i}.${j}">${svg(it.art)}<span><b>${it.name}</b><small>${it.sub}</small></span></button>`).join('')}</div>`).join('')}<h2>הגדרות</h2><div class="sets">${SETTINGS.map(([k, name]) => `<button type="button" data-set="${k}">${name}</button>`).join('')}</div><h2>עוד דפים</h2><nav class="links" aria-label="עוד דפים">${PAGES.map(([href, name]) => `<a href="${href}">${name}</a>`).join('')}</nav></div>`;
    shadow.querySelectorAll('[data-place]').forEach((b) => { b.onclick = () => { const [i, j] = b.dataset.place.split('.'); openPlace(PLACES[i].items[j], true); }; });
    shadow.querySelectorAll('[data-set]').forEach((b) => { b.onclick = () => flip(b.dataset.set); });
    shadow.querySelectorAll('.btns [data-tab]').forEach((b) => { b.onclick = () => openPlace({ tab: b.dataset.tab, at: b.dataset.at }); });
    const toMenu = () => { win.history.pushState({ sh: 'menu' }, ''); openMenu(); };
    $('#more').onclick = toMenu;
    $('#all').onclick = toMenu;
    $('#mx').onclick = () => { if (win.history.state && win.history.state.sh === 'menu') win.history.back(); else openHome(true); };
    $('#snd').onclick = () => { flip('quiet'); tone(5); };
    $('#big').onclick = () => { if (!prefs().large && doc.body.classList.contains('text-large')) doc.getElementById('btn-toggle-font')?.click(); else flip('large'); paintSettings(); };
    $('#x').onclick = leave;
    $('#keys').innerHTML = `${KEY.map((n, i) => `<button type="button" class="key" data-n="${n}" style="--c:${COL[n]};--t:${ink(n)};--h:${i < 5 ? 92 - i * 3 : 80 - (i - 5) * 3}px">${n}</button>`).join('')}<div class="ctl"><button type="button" class="chk" id="chk">בדיקה</button><button type="button" class="del" id="del">למחוק</button></div>`;
    $('#keys').querySelectorAll('.key').forEach((b) => { b.onclick = () => press(Number(b.dataset.n)); });
    $('#chk').onclick = check;
    $('#del').onclick = erase;
    // The practice page listens to the same keys for its instruments; here they are digits.
    win.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      e.stopPropagation();
      if ($('#play').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^\d$/.test(e.key)) press(Number(e.key));
      else if (e.key === 'Backspace') erase();
      else if (e.key === 'Enter' && e.composedPath()[0].tagName !== 'BUTTON') check();
      else if (e.key === 'Escape') leave();
    }, true);
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) hush(); });

    const back = doc.createElement('button');
    back.type = 'button';
    back.id = 'shBack';
    back.className = 'sh-back no-print';
    back.textContent = '♫ לדף הבית';
    back.onclick = () => {
      if (typeof stopItemMusic === 'function') stopItemMusic();
      win.history.pushState(null, '', win.location.pathname);
      openHome(true);
    };
    const main = doc.getElementById('main');
    main.insertBefore(back, main.firstChild);

    paintHome();
    const m = /^#tab-(\w+)$/.exec(win.location.hash);
    if (m && m[1] !== 'teacherReport') showTab(m[1]); // initWelcomeHero opens the report, behind its adult gate
    api.mounted = true;
    return true;
  }

  const api = { ROUND, PLACES, PAGES, SETTINGS, INSTRUMENT_KEYS: KEY, fits, skillsOf, pickRound, cleanStore, promptHtml, mount, mounted: false };
  return api;
});
