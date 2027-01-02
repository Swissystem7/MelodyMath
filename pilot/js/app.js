// MM-600 pilot demo — the page: demo sign-in, the student unit and the teacher view.
//
// MM-601: real music in every exercise, the curriculum each topic covers,
// a "למה זה עובד" panel for adults and a fraction rhythm exercise.
//
// Existing MelodyMath code, loaded read-only by index.html:
//   ../src/lib/musicEngine.js      (the one shared AudioContext, exact note fractions, unlock)
//   ../src/lib/instrumentVoices.js (piano, xylophone, organ and wood-click voices)
//   ../src/lib/curriculum.js       (official topics: ids, names, quotes, PDF pages)
// The music of each exercise is planned in js/music.js and the research claims
// live in js/research.js. If the sound code is missing (or the browser has no
// Web Audio), the demo still works and says so: every sound also has a picture
// and a written line, so sound is never the only channel.
(function () {
  'use strict';

  const G = globalThis;
  const SEED = G.MM_PILOT_SEED || { accounts: [] };
  const BASE = G.MMPilotUnit;
  // Above music(): that call reads this list while the file is still loading.
  const MUSIC_NEEDED = ['chips', 'plan', 'barFill', 'caption', 'hint', 'describe', 'play', 'stop', 'setMuted', 'isMuted'];
  const M = music();
  const R = research();
  const CURRICULUM = BASE.CURRICULUM || {};      // older unit.js (MM-600) had no curriculum ids
  const CURRICULUM_NOTE = BASE.CURRICULUM_NOTE || {};
  // MM-610: many units. js/coverage.js lists them (the legacy "סופרים צלילים"
  // first, then js/units.js); js/score.js plans the music of the new ones and
  // js/checks.js holds the pre/post checks without music. Each is optional:
  // a missing file leaves the legacy unit working as before.
  const COV = coverage();
  const S = G.MMPilotScore || { plan: function () { return { rows: [], notes: [], svg: '' }; }, describe: function () { return ''; } };
  const K = G.MMPilotChecks || { checkFor: function () { return []; }, score: function () { return null; }, compare: function () { return {}; } };
  const SOURCES = (G.MMPilotUnits && G.MMPilotUnits.SOURCES) || {};
  const UNITS = COV.allUnits();
  let UNIT = UNITS[0];
  // The unit helpers of js/unit.js, bound to the open unit unless one is passed.
  const U = Object.assign({}, BASE, {
    topicReport: function (r, u) { return BASE.topicReport(r, u || UNIT); },
    gaps: function (r, u) { return BASE.gaps(r, u || UNIT); },
    stars: function (r, u) { return BASE.stars(r, u || UNIT); }
  });

  function isCoverageValid(c) {
    if (!c) return false;
    if (typeof c.allUnits !== 'function') return false;
    return typeof c.map === 'function';
  }

  function legacyUnitTopics() {
    return typeof BASE.topicsOf === 'function' ? BASE.topicsOf() : [];
  }

  function coverage() {
    const c = G.MMPilotCoverage;
    if (isCoverageValid(c)) return c;
    try { G.console.warn('[MelodyMath pilot] js/coverage.js is unavailable: only the first unit is shown.'); } catch (e) { /* no console */ }
    const legacy = Object.assign({}, BASE.UNIT, { legacy: true, topics: legacyUnitTopics() });
    return {
      allUnits: function () { return [legacy]; },
      map: function () { return { total: 0, covered: 0, rows: [] }; },
      currOf: function (u, q) { return CURRICULUM[q.topic] || []; }
    };
  }
  function unitById(id) { return UNITS.filter(function (u) { return u.id === id; })[0] || null; }
  function isLegacyQ(q) { return !q.kind || q.kind === 'rhythm'; }
  function hasChecks(u) { return K.checkFor((u || UNIT).id, 'pre', { extended: true }).length > 0; }
  const store = G.MMPilotStore.create(safeStorage());
  const root = document.getElementById('mm-app');

  function safeStorage() {
    try {
      const s = G.localStorage;
      const k = 'mmPilot.v1.probe';
      s.setItem(k, '1'); s.removeItem(k);
      return s;
    } catch (e) { return null; } // private mode: an in-memory store, said on screen
  }
  const PERSISTENT = !!safeStorage();

  // ---------------------------------------------------------------- fail-safe globals (MM-602)
  // The pilot is several files. A browser that cached an older copy of one of
  // them (e.g. MM-600's page without js/music.js) can run it next to this
  // newer app.js. Every call into js/music.js therefore goes through music():
  // if MMPilotMusic is missing, lacks a function, or a function throws, the
  // demo warns once in the console, plays no sound, and keeps working: the
  // pictures, captions and the rhythm bar fall back to the plain versions below.
  function createMusicFallback() {
    const CHOICE_BEATS = { quarter: 1, half: 2, whole: 4 };
    let muted = false;
    return {
      CHOICES: [
        { id: 'quarter', symbol: '♩', fraction: '1/4', he: 'רבע תיבה' },
        { id: 'half', symbol: '𝅗𝅥', fraction: '1/2', he: 'חצי תיבה' },
        { id: 'whole', symbol: '𝅝', fraction: '1', he: 'תיבה שלמה' }
      ],
      GIVEN: [{ note: 'E4', fraction: '1/4' }, { note: 'D4', fraction: '1/4' }],
      chips: function () { return []; },
      plan: function () { return []; },
      barFill: function (id) {
        const c = CHOICE_BEATS[id] || 0;
        const beats = 2 + c;
        return { status: beats === 4 ? 'full' : beats < 4 ? 'short' : 'over', beats: beats, choiceBeats: c };
      },
      caption: function () { return ''; },
      hint: function (q) { return U.hintText(q); },
      describe: function () { return ''; },
      play: function () { return 'silent'; },
      stop: function () {},
      setMuted: function (v) { muted = !!v; },
      isMuted: function () { return muted; }
    };
  }

  function inspectLiveMusic(live) {
    if (!live) return { ok: false, missing: ['MMPilotMusic'] };
    const missing = MUSIC_NEEDED.filter(function (k) { return typeof live[k] !== 'function'; });
    const hasArrays = Array.isArray(live.CHOICES) && Array.isArray(live.GIVEN);
    const ok = missing.length === 0 && hasArrays;
    return { ok: ok, missing: missing };
  }

  function bindSafeMusicMethod(live, fallback, k, warn) {
    return function () {
      try {
        return live[k].apply(live, arguments);
      } catch (e) {
        warn(k + ' threw: ' + (e && e.message));
        return fallback[k].apply(null, arguments);
      }
    };
  }

  function createMusicSafeWrapper(live, fallback, warn) {
    const safe = { CHOICES: live.CHOICES, GIVEN: live.GIVEN };
    MUSIC_NEEDED.forEach(function (k) {
      safe[k] = bindSafeMusicMethod(live, fallback, k, warn);
    });
    return safe;
  }

  function getMusicWhy(status) {
    if (status.missing.length) return 'missing ' + status.missing.join(', ');
    return 'missing CHOICES/GIVEN';
  }

  function music() {
    const live = G.MMPilotMusic;
    let warned = false;
    const warn = function (why) {
      if (warned) return;
      warned = true;
      try { G.console.warn('[MelodyMath pilot] music is unavailable (' + why + '): the demo continues without sound.'); } catch (e) { /* no console */ }
    };
    const fallback = createMusicFallback();
    const status = inspectLiveMusic(live);
    if (!status.ok) {
      warn(getMusicWhy(status));
      return fallback;
    }
    return createMusicSafeWrapper(live, fallback, warn);
  }

  function research() {
    const r = G.MMPilotResearch;
    if (r && Array.isArray(r.CLAIMS)) return r;
    try { G.console.warn('[MelodyMath pilot] research claims are unavailable: the panel shows none.'); } catch (e) { /* no console */ }
    return { CLAIMS: [], HONESTY: '', FROM: '' };
  }

  // ---------------------------------------------------------------- audio
  const engine = G.musicEngine || null;
  if (engine && typeof engine.installAudioUnlock === 'function') engine.installAudioUnlock(document);

  // Plays a stage of the current exercise and lights each note on screen as it sounds.
  function playStage(q, stage, choice) {
    const notes = isLegacyQ(q) ? M.plan(q, stage, choice) : S.plan(q.music, stage).notes;
    const audio = M.play(q.id + ':' + stage, notes, highlight);
    state.audio = audio;
    return audio;
  }

  function activateElement(selector) {
    const el = root.querySelector(selector);
    if (el) el.classList.add('is-on');
  }

  function highlight(n) {
    root.querySelectorAll('.is-on').forEach(function (el) { el.classList.remove('is-on'); });
    if (!n) return;
    if (n.chip != null) activateElement('[data-chip="' + n.chip + '"]');
    if (n.beat != null) activateElement('[data-beat="' + n.beat + '"]');
  }

  function stopSound() { M.stop(); }

  function soundLine(text) {
    if (state.audio === 'played') return '🔊 ' + text;
    return (M.isMuted() ? '🔇 הצליל כבוי' : '🔈 הצליל לא זמין במכשיר הזה') + ' — אותה מנגינה מוצגת בתמונה ובכתב. ' + text;
  }

  // ---------------------------------------------------------------- helpers
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Class mode: a child is the shared student account plus a number, id
  // "<student id>#<n>". Everything that is kept per student (progress, checks,
  // assignments, the report) then works per child without any name.
  function classSize() { return typeof store.classSize === 'function' ? store.classSize() : 0; }
  function childOf(base, n) {
    return { id: base.id + '#' + n, baseId: base.id, child: n, role: 'student', username: base.username, grade: base.grade, displayName: 'ילד/ה ' + n };
  }
  function parseAccountId(id) {
    const m = /^(.*)#(\d+)$/.exec(String(id || ''));
    return { baseId: m ? m[1] : id, childNum: m ? Number(m[2]) : null };
  }
  function accountById(id) {
    const parsed = parseAccountId(id);
    const base = SEED.accounts.filter(function (a) { return a.id === parsed.baseId; })[0] || null;
    if (!parsed.childNum || !base) return base;
    return base.role === 'student' && parsed.childNum >= 1 && parsed.childNum <= classSize() ? childOf(base, parsed.childNum) : null;
  }
  function students() {
    const seed = SEED.accounts.filter(function (a) { return a.role === 'student'; });
    const size = classSize();
    if (!size) return seed;
    const out = [];
    seed.forEach(function (base) { for (let n = 1; n <= size; n++) out.push(childOf(base, n)); });
    return out;
  }
  function fmtDate(ms) {
    try { return new Date(ms).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }); } catch (e) { return ''; }
  }
  function starsText(n) { return '★'.repeat(n) + '☆'.repeat(3 - n); }
  function mathHtml(q) { return '<span class="ltr">' + esc(U.questionText(q)) + '</span>'; }
  // A check question can be an exercise, or an exercise inside a Hebrew sentence. Only the
  // exercise runs left to right; without this "14 − 8 = ?" is shown as "? = 8 − 14".
  const EXERCISE = /\(?[\d?][\d?()]*(?:(?:\s+[+−×:=]\s*|\/)\(?[\d?][\d?()]*)+/g;
  function checkHtml(text) { return esc(text).replace(EXERCISE, '<span class="ltr">$&</span>'); }

  function isPostCheckDue(p, u) {
    return !!(p.completedAt && hasChecks(u) && !p.post);
  }

  function isLaterCheckDue(p) {
    if (!p.completedAt) return false;
    return typeof K.laterDue === 'function' && K.laterDue(p);
  }

  function countAnsweredQuestions(results) {
    if (!results) return 0;
    return Object.keys(results).filter(function (k) {
      const r = results[k];
      return r && (r.correct || r.revealed);
    }).length;
  }

  function isUnitInProgress(p, answered) {
    if (p.lessonDone) return true;
    if (answered > 0) return true;
    return !!p.pre;
  }

  function getCheckStatus(p, u) {
    if (isPostCheckDue(p, u)) return { key: 'post', text: 'נשארה בדיקה קצרה אחרי' };
    if (isLaterCheckDue(p)) return { key: 'later', text: 'מחכה בדיקת המשך' };
    return null;
  }

  function unitStatus(p, unit) {
    const u = unit || UNIT;
    const checkStatus = getCheckStatus(p, u);
    if (checkStatus) return checkStatus;
    if (p.completedAt) return { key: 'done', text: 'הושלמה' };
    const answered = countAnsweredQuestions(p.results);
    if (isUnitInProgress(p, answered)) return { key: 'progress', text: 'בתהליך · ' + answered + ' מתוך ' + u.questions.length };
    return { key: 'new', text: 'טרם התחילו' };
  }

  // "לפני 1/3 · אחרי 3/3" — the checks without music, before and after the unit.
  function prepostText(p) {
    const c = K.compare(p.pre, p.post);
    if (!c || !c.pre) return '';
    return 'לפני ' + c.pre + (c.post ? ' · אחרי ' + c.post : ' · אחרי: עוד לא');
  }
  function prepostHtml(p, testid) {
    const t = prepostText(p);
    if (!t) return '';
    const c = K.compare(p.pre, p.post);
    return '<span class="mm-chip mm-chip--prepost" data-testid="' + testid + '" data-pre="' + esc(c.pre) + '" data-post="' + esc(c.post || '') + '"'
      + (c.change != null ? ' data-change="' + c.change + '"' : '') + '><span class="ltr">' + esc(t) + '</span></span>';
  }
  function changeText(c) {
    if (!c || c.change == null) return '';
    return c.change > 0 ? 'שיפור של ' + c.change : c.change === 0 ? 'ללא שינוי' : 'ירידה של ' + (-c.change);
  }

  // Optional media slots (MM-614, content from later): a unit illustration,
  // a child-level sentence per exercise (whyKid), and a narration per exercise.
  // Each is hidden when its file is missing, so the demo never depends on them.
  function unitArt(u) {
    return '<img class="mm-unit-art" data-testid="unit-art" src="../assets/pilot/units/' + esc(u.id) + '.webp" alt="' + esc('איור ליחידה: ' + u.title) + '" width="96" height="96" loading="lazy" decoding="async">';
  }
  const narrationOk = {};
  function narrationUrl(q) { return '../sounds/pilot/' + encodeURIComponent(q.id) + '.mp3'; }
  function showNarrationButton(qid) {
    const b = root.querySelector('[data-testid="narration"][data-q="' + qid + '"]');
    if (b) b.hidden = false;
  }

  function isAudioResponse(r) {
    if (!r || !r.ok) return false;
    const ct = r.headers ? r.headers.get('content-type') : null;
    return /audio/.test(ct || 'audio');
  }

  function probeNarration(q) {
    if (!G.fetch) return;
    const btn = root.querySelector('[data-testid="narration"]');
    if (!btn) return;
    if (narrationOk[q.id] === true) { showNarrationButton(q.id); return; }
    if (narrationOk[q.id] === false) return;
    G.fetch(narrationUrl(q), { method: 'HEAD' })
      .then(function (r) {
        narrationOk[q.id] = isAudioResponse(r);
        if (narrationOk[q.id]) showNarrationButton(q.id);
      })
      .catch(function () { narrationOk[q.id] = false; });
  }

  // ---------------------------------------------------------------- state
  // js/short.js: the short version of the demo unit. Without it the full version is shown, as before.
  const KID = G.MMPilotShort || null;
  let fullText = !!KID && KID.readFull(safeStorage());
  // A child who chose the quiet mode in the app gets a quiet unit too.
  const quietChild = (function () { try { return !!KID && typeof loadAccess === 'function' && !!loadAccess().quiet; } catch (_e) { return false; } })();
  if (quietChild) M.setMuted(true);
  function soundBack() { return quietChild ? KID.quietSign() : M.isMuted() ? KID.soundOff() : ''; }
  function shortOn() { return !!KID && KID.has(UNIT) && !fullText; }

  const state = { view: 'login', account: null, typed: '', choice: null, qState: 'idle', audio: null, lessonStatus: '', flash: '', whyOpen: false };

  function go(view) {
    stopSound();
    state.view = view;
    state.typed = '';
    state.choice = null;
    state.qState = 'idle';
    state.audio = null;
    render();
    const h = root.querySelector('h1, h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: false }); }
    G.scrollTo(0, 0);
  }

  // In class mode the shared student sign-in is followed by "who am I?".
  function signedInView(acc) { return acc.role === 'teacher' ? 'teacher' : (classSize() && !acc.child ? 'who' : 'student-home'); }
  function signOutClean() { state.preview = null; UNIT = UNITS[0]; }

  // ---------------------------------------------------------------- views
  // Inside a unit a student can go back to the list of units without signing
  // out; progress is already saved per exercise, so the unit resumes where it
  // was. A teacher preview has its own "חזרה ללוח" bar, so it gets no second one.
  const IN_UNIT = ['lesson', 'exercise', 'check-pre', 'check-post', 'check-later'];
  function topbar(title, sub, end) {
    const back = state.account && state.account.role !== 'teacher' && !state.preview && IN_UNIT.indexOf(state.view) >= 0;
    return '<div class="mm-topbar">'
      + '<div class="mm-topbar__actions">'
      + '<button type="button" class="mm-icon-btn" data-act="signout" data-testid="signout">יציאה</button>'
      + (back ? '<button type="button" class="mm-icon-btn" data-act="home" data-testid="units-home" aria-label="חזרה לרשימת היחידות">היחידות</button>' : '')
      + '</div>'
      + '<div class="mm-topbar__title"><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>'
      + (end || '<span class="mm-badge mm-badge--quiet" aria-hidden="true">הדגמה</span>')
      + '</div>';
  }

  function viewLogin() {
    return '<section class="mm-view" data-testid="view-login" aria-labelledby="login-title">'
      + '<div class="mm-hero"><h1 id="login-title">MelodyMath</h1><p>הדגמת פיילוט · כיתות א׳–ו׳</p></div>'
      + '<form class="mm-card" data-testid="login-form" novalidate>'
      + '<h2>כניסה לחשבון הדגמה</h2>'
      + '<label class="mm-field">שם משתמש<input name="username" data-testid="login-username" autocomplete="off" autocapitalize="none" spellcheck="false" dir="ltr" required></label>'
      + '<label class="mm-field">סיסמה<input name="password" type="password" data-testid="login-password" autocomplete="off" dir="ltr" required></label>'
      + (state.flash ? '<div class="mm-error" role="alert" data-testid="login-error">' + esc(state.flash) + '</div>' : '')
      + '<button type="submit" class="mm-btn" data-testid="login-submit">כניסה</button>'
      + '</form>'
      + '<p class="mm-fineprint">כניסת הדגמה בצד הלקוח בלבד — זו לא אבטחה אמיתית. הנתונים נשמרים רק בדפדפן של המכשיר הזה.</p>'
      + (PERSISTENT ? '' : '<p class="mm-error" role="status">הדפדפן חוסם שמירה מקומית, ולכן ההתקדמות לא תישמר אחרי רענון.</p>')
      + '</section>';
  }

  // The unit shown first on the student's home: the newest assignment, else
  // the unit last opened on this device, else the first unit.
  function featuredUnit(acc) {
    const tasks = store.assignmentsFor(acc.id).slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    const fromTask = tasks.length ? unitById(tasks[0].unitId) : null;
    return fromTask || unitById(typeof store.lastUnit === 'function' ? store.lastUnit() : null) || UNITS[0];
  }

  // Class mode: the child taps their number. No names on the device.
  function viewWho() {
    const size = classSize();
    let btns = '';
    for (let n = 1; n <= size; n++) btns += '<button type="button" class="mm-key" data-act="child" data-child="' + n + '" data-testid="child-' + n + '" aria-label="ילד או ילדה מספר ' + n + '">' + n + '</button>';
    return '<section class="mm-view" data-testid="view-who">'
      + topbar('מי אני?', 'בוחרים את המספר שקיבלתם מהמורה')
      + '<div class="mm-card"><p>לחצו על המספר שלכם. כך התרגול והבדיקות נשמרים רק לכם.</p>'
      + '<div class="mm-who" role="group" aria-label="המספר שלי">' + btns + '</div></div></section>';
  }

  function assignmentCardHtml(tasks) {
    if (!tasks.length) {
      return '<div class="mm-card" data-testid="no-assignment"><p>אין עדיין משימה מהמורה. אפשר לתרגל את היחידה בינתיים.</p></div>';
    }
    const items = tasks.map(function (t) {
      const u = unitById(t.unitId);
      return '<h3 data-testid="assignment-title">' + esc(u ? u.title : t.unitId) + '</h3>'
        + '<p class="mm-sub">הוקצתה ב־' + esc(fmtDate(t.createdAt)) + '</p>'
        + (t.note ? '<p class="mm-teacher-note" data-testid="assignment-note">' + esc(t.note) + '</p>' : '');
    }).join('');
    return '<div class="mm-card mm-task" data-testid="assignment-card">'
      + '<span class="mm-chip mm-chip--yellow">משימה מהמורה</span>' + items + '</div>';
  }

  function unitCardStartLabel(stKey) {
    if (stKey === 'done') return 'לצפייה בסיכום';
    if (stKey === 'new') return 'מתחילים ←';
    return 'ממשיכים מהמקום שעצרנו ←';
  }

  function featuredUnitCardHtml(unit, p, st) {
    const starsHtml = st.key === 'done' ? '<p data-testid="unit-stars" aria-label="' + U.stars(p.results, unit) + ' כוכבים">' + starsText(U.stars(p.results, unit)) + '</p>' : '';
    const checksLabel = hasChecks(unit) ? 'בדיקה קצרה, ' : '';
    return '<div class="mm-card mm-card--ink mm-task" data-testid="unit-card" data-unit="' + esc(unit.id) + '">'
      + '<div class="mm-task__row"><h3>' + esc(unit.title) + '</h3><span class="mm-chip" data-testid="unit-status" data-status="' + st.key + '">' + esc(st.text) + '</span></div>'
      + '<p class="mm-sub">' + esc(unit.subtitle) + ' · כיתות ' + esc(unit.grades) + ' · ' + checksLabel + 'שיעור קצר ו־' + unit.questions.length + ' תרגילים</p>'
      + starsHtml + prepostHtml(p, 'unit-prepost')
      + '<button type="button" class="mm-btn" data-act="open-unit" data-unit="' + esc(unit.id) + '" data-testid="open-unit">' + unitCardStartLabel(st.key) + '</button>'
      + '</div>';
  }

  function otherUnitsListHtml(acc, featuredId) {
    const others = UNITS.filter(function (u) { return u.id !== featuredId; });
    const rows = others.map(function (u) {
      const up = store.progress(acc.id, u.id);
      const us = unitStatus(up, u);
      return '<li class="mm-unit-row" data-testid="unit-row" data-unit="' + esc(u.id) + '">'
        + '<div class="mm-unit-row__text"><strong>' + esc(u.title) + '</strong><span class="mm-sub">כיתות ' + esc(u.grades) + ' · ' + u.questions.length + ' תרגילים</span>'
        + '<span class="mm-chip" data-testid="unit-row-status" data-status="' + us.key + '">' + esc(us.text) + '</span>' + prepostHtml(up, 'unit-row-prepost') + '</div>'
        + '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="open-unit" data-unit="' + esc(u.id) + '" data-testid="open-unit-' + esc(u.id) + '" aria-label="פתיחת היחידה ' + esc(u.title) + '">פתיחה</button></li>';
    }).join('');
    return '<div class="mm-card" data-testid="unit-list"><h3>עוד יחידות</h3><ul class="mm-unit-list">' + rows + '</ul></div>';
  }

  function viewStudentHome() {
    const acc = state.account;
    const unit = featuredUnit(acc);
    const p = store.progress(acc.id, unit.id);
    const st = unitStatus(p, unit);
    const tasks = store.assignmentsFor(acc.id);
    return '<section class="mm-view" data-testid="view-student-home">'
      + topbar('שלום, ' + acc.displayName, 'כיתה ' + (acc.grade || 'א׳–ו׳'))
      + '<h2 class="sr-only">המשימות שלי</h2>'
      + assignmentCardHtml(tasks)
      + featuredUnitCardHtml(unit, p, st)
      + otherUnitsListHtml(acc, unit.id)
      + curriculumExplorerCard('student')
      + '<p class="mm-fineprint">ההתקדמות נשמרת אוטומטית במכשיר הזה.</p>'
      + '</section>';
  }

  // ---------------------------------------------------------------- curriculum (read from src/lib/curriculum.js)
  function curriculumRow(id) {
    const row = typeof G.topicById === 'function' ? G.topicById(id) : null;
    if (!row) return null;
    const order = (G.OFFICIAL_ORDER && G.OFFICIAL_ORDER[row.grade]) || [];
    const placed = order.filter(function (o) { return o[0] === row.topic; })[0];
    const page = placed ? placed[1] : null;
    const file = String(row.sourceUrl || '').split('/').pop();
    return {
      id: row.topicId, grade: row.grade, topic: row.topic,
      strand: typeof G.strandHe === 'function' ? G.strandHe(row.strand) : row.strand,
      quote: row.quote, page: page, file: file,
      url: page ? row.sourceUrl + '#page=' + page : row.sourceUrl
    };
  }

  function curriculumBadge(q) {
    const ids = COV.currOf(UNIT, q) || [];
    const rows = ids.map(curriculumRow).filter(Boolean);
    if (!rows.length) return '';
    const text = rows.map(function (r) { return r.id + ' · ' + r.grade + '׳'; }).join(' | ');
    const title = rows.map(function (r) { return r.id + ': ' + r.topic + ' (כיתה ' + r.grade + '׳)'; }).join('; ');
    return '<span class="mm-chip mm-chip--curr" data-testid="q-curriculum" title="' + esc(title) + '"><span class="sr-only">נושא בתוכנית הלימודים: </span>תוכנית: <span class="ltr">' + esc(text) + '</span></span>';
  }

  // ---------------------------------------------------------------- music on screen
  function chipsHtml(q, stage) {
    const cs = M.chips(q, stage);
    const ROLE_HE = { a: 'פסנתר', b: 'קסילופון', removed: 'מורידים', ten: 'עשרת', 'removed-ten': 'מורידים', one: 'יחידה', home: 'הביתה' };
    return '<div class="mm-notes" aria-hidden="true" data-testid="music-notes" data-count="' + cs.filter(function (c) { return c.role !== 'home'; }).length + '">'
      + cs.map(function (c) {
        const glyph = c.role === 'home' ? '⌂' : (c.role === 'ten' || c.role === 'removed-ten') ? '10' : '♪';
        return '<span class="mm-note mm-note--' + c.role + '" data-chip="' + c.index + '" data-role="' + c.role + '" style="--step:' + c.step + '" title="' + ROLE_HE[c.role] + '">' + glyph + '</span>';
      }).join('') + '</div>';
  }

  function legendHtml(q) {
    if (q.music === 'join') return '<span class="mm-key-dot mm-note--a"></span>פסנתר <span class="mm-key-dot mm-note--b"></span>קסילופון';
    if (q.music === 'remove') return '<span class="mm-key-dot mm-note--a"></span>נשארים <span class="mm-key-dot mm-note--removed"></span>מורידים (✕)';
    return '<span class="mm-key-dot mm-note--ten"></span>עשרת (עוגב נמוך) <span class="mm-key-dot mm-note--one"></span>יחידה (קסילופון)';
  }

  // The 4/4 bar of q7: 4 beat cells, two quarter notes given, the rest open
  // until the child has answered (then the chosen rhythm is drawn, with the
  // silence it leaves or the part that spills over the bar line).
  function barCellsHtml() {
    let cells = '';
    for (let b = 0; b < 6; b++) {
      const outCls = b >= 4 ? ' is-out' : '';
      const numText = b < 4 ? String(b + 1) : '';
      cells += '<span class="mm-bar__beat' + outCls + '" data-beat="' + b + '" style="grid-column:' + (b + 1) + '">' + numText + '</span>';
    }
    return cells;
  }

  function barGivenNotesHtml() {
    return M.GIVEN.map(function (g, i) {
      return '<span class="mm-bar__note mm-note--a" data-chip="' + i + '" style="grid-column:' + (i + 1) + ' / span 1">♩ <span class="ltr">1/4</span></span>';
    }).join('');
  }

  function barChoiceHtml(choice, fill) {
    if (!choice) {
      return '<span class="mm-bar__slot" style="grid-column:3 / span 2">?</span>';
    }
    const span = fill.choiceBeats;
    const overCls = fill.status === 'over' ? ' is-over' : '';
    let html = '<span class="mm-bar__note mm-note--b' + overCls + '" data-chip="2" style="grid-column:3 / span ' + span + '">' + choice.symbol + ' <span class="ltr">' + choice.fraction + '</span></span>';
    if (fill.status === 'short') {
      html += '<span class="mm-bar__gap" style="grid-column:' + (3 + span) + ' / 5">שקט</span>';
    }
    return html;
  }

  function barFillLabel(fill) {
    if (!fill) return '';
    if (fill.status === 'full') return 'התיבה מלאה';
    if (fill.status === 'short') return 'התיבה עוד לא מלאה';
    return 'הקצב עובר את סוף התיבה';
  }

  function barHtml(q, shown) {
    const fill = shown ? M.barFill(shown) : null;
    const choice = shown ? M.CHOICES.filter(function (c) { return c.id === shown; })[0] : null;
    const grid = barCellsHtml() + barGivenNotesHtml() + barChoiceHtml(choice, fill);
    const label = barFillLabel(fill);
    return '<div class="mm-bar" dir="ltr" data-testid="rhythm-bar" data-fill="' + (fill ? fill.status : 'open') + '" aria-hidden="true">'
      + '<div class="mm-bar__grid">' + grid + '</div>'
      + (label ? '<div class="mm-bar__label" dir="rtl">' + label + '</div>' : '')
      + '</div>';
  }

  function resolveRhythmShown(q, solved) {
    if (q.kind !== 'rhythm') return null;
    if (solved) return q.answer;
    if (state.qState === 'wrong' || state.qState === 'retry') return state.lastChoice;
    return null;
  }

  function replayButtonText(solved, rhythm) {
    if (solved) return 'להשמיע שוב את המנגינה השלמה';
    if (rhythm) return 'להשמיע את התיבה';
    return 'להשמיע את המנגינה';
  }

  function musicCard(q, stage) {
    const solved = stage === 'right' || stage === 'reveal';
    const rhythm = q.kind === 'rhythm';
    const shown = resolveRhythmShown(q, solved);
    const badgeText = rhythm ? 'שומעים ורואים: קצב בתיבה' : 'שומעים ורואים: המנגינה היא התרגיל';
    const legend = rhythm ? '' : '<span class="mm-legend">' + legendHtml(q) + '</span>';
    const body = rhythm ? barHtml(q, shown) : chipsHtml(q, stage);
    const replayText = replayButtonText(solved, rhythm);
    return '<div class="mm-card mm-music" data-testid="music-card">'
      + '<div class="mm-music__head"><span class="mm-chip mm-chip--yellow">' + badgeText + '</span>' + legend + '</div>'
      + body
      + '<p class="mm-caption" data-testid="music-caption" data-stage="' + (solved ? 'solved' : 'open') + '">' + esc(M.caption(q, stage)) + '</p>'
      + '<p class="sr-only" data-testid="music-describe">' + esc(M.describe(q, stage)) + '</p>'
      + '<div class="mm-row-actions">'
      + '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="replay" data-testid="replay">▶ ' + replayText + '</button>'
      + soundToggle()
      + '</div></div>';
  }

  function soundToggle() {
    const off = M.isMuted();
    return '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="sound" data-testid="sound-toggle" aria-pressed="' + (off ? 'true' : 'false') + '">' + (off ? '🔇 בלי צליל' : '🔊 עם צליל') + '</button>';
  }

  // ---------------------------------------------------------------- MM-610: new units' music on screen
  const KIND_HE = {
    beats: 'תיבות ופְעָמוֹת', steps: 'צעדים בסולם', place: 'כלי לכל מקום במספר', pattern: 'דגם שחוזר',
    pitch: 'עמודות שמתנגנות', durations: 'משכי תווים בתיבה', turn: 'סיבוב שלם = תיבה', shape: 'צורה = לולאה של פְעָמוֹת', tempo: 'שני קצבים באותו זמן',
    contrast: 'גבוה או נמוך, ארוך או קצר', canon: 'אותם משפטים, סדר אחר', body: 'מחיאות ורקיעות', solid: 'קודקוד, מקצוע, פאה'
  };

  // The planned score (js/score.js) drawn as rows of groups of tokens; each
  // token has the data-chip its note lights up, so sound and picture match.
  function scoreHtml(plan) {
    let count = 0;
    const rows = plan.rows.map(function (r) {
      return '<div class="mm-sc__row ' + esc(r.cls) + '">' + (r.label ? '<div class="mm-sc__label">' + esc(r.label) + '</div>' : '')
        + '<div class="mm-sc__groups">' + r.groups.map(function (g) {
          return '<div class="mm-sc__group ' + esc(g.cls) + '"><div class="mm-sc__tokens">' + g.tokens.map(function (k) {
            if (k.role !== 'rest' && k.role !== 'silence') count++;
            return '<span class="mm-tok mm-tok--' + esc(k.role) + '" data-chip="' + k.chip + '" data-role="' + esc(k.role) + '" style="--step:' + k.step + ';--w:' + k.w + '">' + esc(k.t) + '</span>';
          }).join('') + '</div>' + (g.label ? '<span class="mm-sc__glabel">' + esc(g.label) + '</span>' : '') + '</div>';
        }).join('') + '</div></div>';
    }).join('');
    return (plan.svg ? '<div class="mm-sc__art" aria-hidden="true">' + plan.svg + '</div>' : '')
      + '<div class="mm-sc" dir="ltr" aria-hidden="true" data-testid="music-notes" data-count="' + count + '">' + rows + '</div>';
  }

  function scoreCard(q, stage) {
    const solved = stage === 'right' || stage === 'reveal';
    return '<div class="mm-card mm-music" data-testid="music-card" data-music-kind="' + esc(q.music.kind) + '">'
      + '<div class="mm-music__head"><span class="mm-chip mm-chip--yellow">שלב 2 · שומעים ורואים: ' + esc(KIND_HE[q.music.kind] || '') + '</span></div>'
      + scoreHtml(S.plan(q.music, stage))
      + '<p class="mm-caption" data-testid="music-caption" data-stage="' + (solved ? 'solved' : 'open') + '">' + esc(q.hear) + '</p>'
      + '<p class="sr-only" data-testid="music-describe">' + esc(S.describe(q.music, stage)) + '</p>'
      + '<div class="mm-row-actions">'
      + '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="replay" data-testid="replay">▶ ' + (solved ? 'להשמיע שוב, עם הסיום' : 'להשמיע') + '</button>'
      + soundToggle()
      + '</div></div>';
  }

  // The child's lesson screen: only which musical skill builds which math skill.
  // The research behind it (evidence level, sources, limits) is for adults and
  // stays in the teacher view (unitsCard) — MM-610 audit 5.11, section ג.
  function childSkillHtml(u) {
    const k = u.skill;
    if (!k) return '';
    return '<div class="mm-skill" data-testid="unit-skill" data-unit="' + esc(u.id) + '">'
      + '<p><strong>🎵 ' + esc(k.music) + '</strong> ← בונה → <strong>🔢 ' + esc(k.math) + '</strong></p></div>';
  }

  // Which musical skill builds which math skill, with the research it rests on.
  function skillHtml(u, testid) {
    const k = u.skill;
    if (!k) return '';
    const src = (k.sources || []).map(function (id) {
      const s = SOURCES[id];
      if (!s) return '<span class="ltr">' + esc(id) + '</span>';
      return s.url ? '<a class="mm-link" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer"><span class="ltr">' + esc(s.cite) + '</span></a>' : '<span class="ltr">' + esc(s.cite) + '</span>';
    }).join(' · ');
    return '<div class="mm-skill" data-testid="' + (testid || 'unit-skill') + '" data-unit="' + esc(u.id) + '">'
      + '<p><strong>🎵 ' + esc(k.music) + '</strong> ← בונה → <strong>🔢 ' + esc(k.math) + '</strong></p>'
      + '<p class="mm-sub">' + esc(k.why) + '</p>'
      + (k.limits ? '<p class="mm-sub">מה זה לא מראה: ' + esc(k.limits) + '</p>' : '')
      + '<p class="mm-sub">רמת ראיה: <strong>' + esc(k.level) + '</strong>. מקורות (MM-503 §2): ' + src + '</p></div>';
  }

  // ---------------------------------------------------------------- lesson
  function lessonBeats() {
    const d = UNIT.lesson.demo;
    return KID.itemOf('lesson', d.a + ' + ' + d.b + ' = ?', d.a + d.b);
  }

  function viewLessonShort() {
    return '<section class="mm-view mm-view--lesson mm-kid" data-testid="view-lesson" data-short="1">'
      + topbar('שיעור', UNIT.title)
      + '<div class="mm-card mm-kid__card">' + KID.pad('lesson') + '</div>' + soundBack()
      + '<button type="button" class="mm-btn" data-act="lesson-done" data-testid="lesson-continue">לַתַּרְגִּילִים ←</button>'
      + KID.toFull() + '</section>';
  }

  function viewLesson() {
    if (shortOn() && KID.beatsFor(lessonBeats())) return viewLessonShort();
    return withShortButton(viewLessonFull());
  }

  // The full version is drawn exactly as before; only the way back to the short one is added, above and below.
  function withShortButton(html) {
    return KID && KID.has(UNIT) ? html.replace(/<\/section>$/, KID.toShort() + '</section>').replace(/^<section[^>]*>/, function (open) { return open + KID.toShort(); }) : html;
  }

  function viewLessonFull() {
    const L = UNIT.lesson;
    if (!UNIT.legacy) {
      return '<section class="mm-view mm-view--lesson" data-testid="view-lesson" data-unit="' + esc(UNIT.id) + '">'
        + topbar('שיעור', UNIT.title)
        + '<div class="mm-card">' + unitArt(UNIT) + '<h2>' + esc(L.title) + '</h2><ul class="mm-lesson-lines">'
        + L.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>'
        + '<div class="mm-card mm-music" data-testid="lesson-music"><div class="mm-music__head"><span class="mm-chip mm-chip--yellow">דוגמה</span></div>'
        + scoreHtml(S.plan(L.demo, 'question'))
        + '<p class="mm-caption" data-testid="lesson-caption">' + esc(L.caption) + '</p></div>'
        + '<div class="mm-card"><h3>מה המוזיקה בונה כאן</h3>' + childSkillHtml(UNIT) + '</div>'
        + '<button type="button" class="mm-play" data-act="lesson-play" data-testid="lesson-play" aria-label="השמעת הדוגמה"><span aria-hidden="true">▶</span>להשמיע</button>'
        + '<div class="mm-status" aria-live="polite" data-testid="lesson-status" data-audio="' + esc(state.audio || '') + '">' + esc(state.lessonStatus) + '</div>'
        + '<div style="margin-top:auto;display:flex;flex-direction:column;gap:8px">'
        + '<div class="mm-small-print">המנגינה תמיד נעצרת לפני שהתרגילים מתחילים</div>'
        + '<button type="button" class="mm-btn mm-btn--white" data-act="lesson-done" data-testid="lesson-continue">לתרגילים ←</button>'
        + '</div></section>';
    }
    const demo = { id: 'lesson', music: 'join', a: L.demo.a, op: '+', b: L.demo.b };
    return '<section class="mm-view mm-view--lesson" data-testid="view-lesson">'
      + topbar('שיעור', UNIT.title)
      + '<div class="mm-card"><h2>' + esc(L.title) + '</h2><ul class="mm-lesson-lines">'
      + L.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>'
      + '<div class="mm-card mm-music" data-testid="lesson-music">'
      + '<div class="mm-music__head"><span class="mm-chip mm-chip--yellow">דוגמה</span><span class="mm-legend">' + legendHtml(demo) + '</span></div>'
      + chipsHtml(demo, 'right')
      + '<p class="mm-caption" data-testid="lesson-caption">שומעים <span class="ltr">3</span> צלילים ועוד <span class="ltr">2</span> = <span class="ltr">5</span> — שתי מנגינות קצרות מתחברות למנגינה אחת.</p>'
      + '</div>'
      + (UNIT.skill ? '<div class="mm-card"><h3>מה המוזיקה בונה כאן</h3>' + childSkillHtml(UNIT) + '</div>' : '')
      + '<button type="button" class="mm-play" data-act="lesson-play" data-testid="lesson-play" aria-label="השמעת הדוגמה: 3 צלילים ועוד 2"><span aria-hidden="true">▶</span>להשמיע</button>'
      + '<div class="mm-status" aria-live="polite" data-testid="lesson-status" data-audio="' + esc(state.audio || '') + '">' + esc(state.lessonStatus) + '</div>'
      + '<div style="margin-top:auto;display:flex;flex-direction:column;gap:8px">'
      + '<div class="mm-small-print">המנגינה תמיד נעצרת לפני שהתרגילים מתחילים</div>'
      + '<button type="button" class="mm-btn mm-btn--white" data-act="lesson-done" data-testid="lesson-continue">לתרגילים ←</button>'
      + '</div></section>';
  }

  // ---------------------------------------------------------------- MM-610: checks before and after (no music)
  // The questions are the same; the words around them are one short sentence.
  function checkIntro(pre, full, items) {
    if (!shortOn()) return withShortCard('<div class="mm-card"><p>' + full + '</p></div>');
    return '<div class="mm-card mm-kid__card">' + KID.line(pre ? KID.SAY.check : KID.SAY.checkAfter, 'check-short', KID.checkRead(pre ? KID.SAY.check : KID.SAY.checkAfter, items)) + KID.toFull() + '</div>';
  }
  function withShortCard(html) { return KID && KID.has(UNIT) ? html + KID.toShort() : html; }

  function viewCheck(phase) {
    const items = K.checkFor(UNIT.id, phase, { extended: true });
    const pre = phase === 'pre';
    const later = phase === 'later';
    return '<section class="mm-view" data-testid="view-check" data-phase="' + phase + '" data-unit="' + esc(UNIT.id) + '">'
      + topbar(pre ? 'בדיקה קצרה — לפני' : later ? 'בדיקת המשך' : 'בדיקה קצרה — אחרי', UNIT.title)
      + checkIntro(pre, (pre
        ? 'לפני שמתחילים: ' + items.length + ' שאלות קצרות, בלי מוזיקה ובלי רמזים. זה לא מבחן — רק כדי לראות אחר כך כמה התקדמתם.'
        : later ? 'עבר שבוע מאז שסיימתם את היחידה. ' + items.length + ' שאלות קצרות בלי מוזיקה — לראות מה זוכרים.'
        : 'סיימתם את התרגילים! עוד ' + items.length + ' שאלות קצרות בלי מוזיקה — לראות מה למדתם.'), items)
      + '<form class="mm-card" data-testid="check-form" data-phase="' + phase + '" novalidate>'
      + items.map(function (it, i) {
        return '<label class="mm-field" data-testid="check-item">' + (i + 1) + '. ' + checkHtml(it.q)
          + '<input name="' + esc(it.id) + '" data-testid="check-input-' + esc(it.id) + '" inputmode="numeric" autocomplete="off" dir="ltr" maxlength="6" aria-label="תשובה לשאלה ' + (i + 1) + '"></label>';
      }).join('')
      + '<button type="submit" class="mm-btn" data-testid="check-submit">' + (pre ? 'סיימתי, לשיעור ←' : later ? 'סיימתי ←' : 'סיימתי, לסיכום ←') + '</button>'
      + '</form></section>';
  }

  // MM-AUTO-764: exact resume (question + think/hear/why stage + class session),
  // kept in its own key so pilot progress/check history is never rewritten.
  const RESUME_KEY = 'mmPilot.v1.resume';
  const resumeMem = {};
  function resumeStorage() { try { return safeStorage(); } catch (e) { return null; } }
  function readResumes() { const s = resumeStorage(); try { if (s) return JSON.parse(s.getItem(RESUME_KEY) || '{}') || {}; } catch (e) {} return resumeMem; }
  function stageOf() { return (state.qState === 'right' || state.qState === 'revealed' || state.qState === 'wrong' || state.qState === 'retry') ? 'why' : (state.audio ? 'hear' : 'think'); }

  function buildResumeRow(p, q) {
    const maxIdx = Math.max(0, UNIT.questions.length - 1);
    const qIdx = Math.min(p.index, maxIdx);
    const isClass = !!classSize();
    return {
      unitId: UNIT.id,
      questionIndex: qIdx,
      questionId: q ? q.id : '',
      stage: stageOf(),
      view: state.view,
      sessionKind: isClass ? 'class' : 'practice',
      classSession: isClass,
      updatedAt: Date.now()
    };
  }

  function writeResumeStore(accountId, unitId, row) {
    const all = readResumes();
    all[accountId] = all[accountId] || {};
    all[accountId][unitId] = row;
    const s = resumeStorage();
    try {
      if (s) s.setItem(RESUME_KEY, JSON.stringify(all));
      else resumeMem[accountId] = all[accountId];
    } catch (e) {
      resumeMem[accountId] = all[accountId];
    }
    return s;
  }

  function notifyExternalResumeSave(account, row, s) {
    if (typeof G !== 'undefined' && typeof G.saveUnitResume === 'function') {
      try {
        const cCode = account.classCode || 'pilot';
        const uName = account.name || account.id;
        G.saveUnitResume(cCode, uName, row, s);
      } catch (e) {}
    }
  }

  function saveResumePosition() {
    if (state.preview || !state.account) return null;
    const p = currentProgress();
    const q = UNIT.questions[Math.min(p.index, UNIT.questions.length - 1)];
    const row = buildResumeRow(p, q);
    const s = writeResumeStore(state.account.id, UNIT.id, row);
    notifyExternalResumeSave(state.account, row, s);
    return row;
  }

  function loadExternalResume(account, unitId) {
    if (typeof G !== 'undefined' && typeof G.loadUnitResume === 'function' && account) {
      try {
        const cCode = account.classCode || 'pilot';
        const uName = account.name || account.id;
        return G.loadUnitResume(cCode, uName, unitId, resumeStorage()) || null;
      } catch (e) {}
    }
    return null;
  }

  function loadResumePosition(unitId) {
    if (!state.account) return null;
    const fromExternal = loadExternalResume(state.account, unitId);
    if (fromExternal) return fromExternal;
    const all = readResumes();
    const forAcc = all[state.account.id];
    return (forAcc && forAcc[unitId]) || null;
  }
  function progressByUnit() { const out = {}; if (!state.account) return out; UNITS.forEach(function (u) { out[u.id] = store.progress(state.account.id, u.id); }); return out; }
  function extraNavHtml(unit, p) {
    const X = G.MMPilotUnitsExtra;
    if (!X) return '';
    const prog = progressByUnit();
    const stageName = typeof X.resumeStageName === 'function' ? X.resumeStageName(stageOf()) : '';
    const stageBadge = stageName ? '<span class="mm-stage-chip" data-testid="stage-indicator" style="margin-inline-start:6px;font-size:0.8rem">שלב: ' + esc(stageName) + '</span>' : '';
    return (typeof X.progressBarHtml === 'function' ? X.progressBarHtml(unit, p) : '')
      + stageBadge
      + (typeof X.skipButtonHtml === 'function' ? X.skipButtonHtml(unit.id, UNITS, prog) : '')
      + (typeof X.quickSwitchHtml === 'function' ? X.quickSwitchHtml(unit.id, UNITS, prog) : '');
  }
  function currentProgress() { return state.preview ? state.preview.p : store.progress(state.account.id, UNIT.id); }
  function saveP(p) {
    if (state.preview) { state.preview.p = p; return; }
    store.saveProgress(state.account.id, UNIT.id, p);
    saveResumePosition();
  }

  function currentQuestion() {
    const p = currentProgress();
    const i = Math.min(p.index, UNIT.questions.length - 1);
    return UNIT.questions[state.qState === 'right' || state.qState === 'revealed' ? state.shownIndex : i];
  }

  function thinkHtml(q) {
    if (!q.think) return '';
    return '<div class="mm-card mm-think" data-testid="think"><span class="mm-chip">שלב 1 · חושבים</span><p>' + esc(q.think) + '</p></div>';
  }

  // Step 3: why — after a right answer, after a wrong one, and when the answer is shown.
  const WHY_KINDS = { right: 'right', revealed: 'reveal', wrong: 'wrong', retry: 'wrong' };
  const WHY_TITLES = { right: 'שלב 3 · למה זה נכון?', reveal: 'שלב 3 · כך חושבים על זה:', wrong: 'שלב 3 · בואו נבין:' };

  function whyText(q, kind) {
    if (kind === 'wrong') return q.wrong;
    if (kind === 'reveal') return q.right.replace(/^נכון(?:\s*[—–-]|[!.,:])?\s*/, '');
    return q.right;
  }

  function whyHtml(q) {
    if (!q || !q.right) return '';
    const kind = WHY_KINDS[state.qState];
    if (!kind) return '';
    const title = WHY_TITLES[kind];
    const text = whyText(q, kind);
    const kidHtml = (q.whyKid && kind !== 'wrong') ? '<p class="mm-why-kid" data-testid="why-kid">' + esc(q.whyKid) + '</p>' : '';
    return '<div class="mm-why-fb mm-why-fb--' + kind + '" data-testid="why-feedback" data-kind="' + kind + '"><strong>' + esc(title) + '</strong>'
      + '<p data-testid="why-text">' + esc(text) + '</p>'
      + kidHtml + '</div>';
  }

  // ---------------------------------------------------------------- exercise helpers
  function exerciseAnswerClass(empty, locked, right, wrong, revealed) {
    let cls = 'mm-answer';
    if (empty && !locked) cls += ' is-empty';
    if (right) cls += ' is-right';
    if (wrong || revealed) cls += ' is-wrong';
    return cls;
  }

  function exerciseChoiceText(q, id) {
    if (q.kind === 'choice') {
      const o = U.choiceOf(q, id);
      return o ? o.label : '';
    }
    const c = M.CHOICES.filter(function (x) { return x.id === id; })[0];
    return c ? c.fraction : '';
  }

  function formatShownAnswer(q, picks, revealed, empty, pending) {
    if (revealed) return String(U.answerOf(q));
    if (empty) return '?';
    if (picks) return exerciseChoiceText(q, pending);
    return pending;
  }

  function getExerciseContext(p, q) {
    const qi = UNIT.questions.indexOf(q);
    const topics = U.topicsOf(UNIT);
    const topic = topics.filter(function (t) { return t.id === q.topic; })[0] || { name: '' };
    const rhythm = q.kind === 'rhythm';
    const picks = rhythm || q.kind === 'choice';
    const right = state.qState === 'right', wrong = state.qState === 'wrong', retry = state.qState === 'retry', revealed = state.qState === 'revealed';
    const locked = right || revealed;
    const pending = picks ? state.choice : state.typed;
    const empty = pending == null || pending === '';
    const stage = right ? 'right' : revealed ? 'reveal' : 'question';
    const ansCls = exerciseAnswerClass(empty, locked, right, wrong, revealed);
    const shownAnswer = formatShownAnswer(q, picks, revealed, empty, pending);
    return { qi, topic, rhythm, picks, right, wrong, retry, revealed, locked, pending, empty, stage, ansCls, shownAnswer };
  }

  function renderFeedbackHint(q) {
    if (!isLegacyQ(q)) return '</div>';
    const hintText = 'רמז: ' + esc(M.hint(q, state.lastChoice));
    const groups = U.hintGroups(q);
    let groupsHtml = '';
    if (groups.length) {
      const dots = groups.map(function (n) {
        return '<div class="mm-hint__group">' + '<span class="mm-hint__dot"></span>'.repeat(n) + '</div>';
      }).join('');
      groupsHtml = '<div class="mm-hint__groups" aria-hidden="true">' + dots + '</div>';
    }
    return '<div class="mm-hint"><div class="mm-hint__text" data-testid="hint">' + hintText + '</div>' + groupsHtml + '</div></div>';
  }

  function renderFeedbackRight(q) {
    return '<div class="mm-fb mm-fb--right" role="status" data-testid="feedback" data-result="right" data-audio="' + esc(state.audio) + '">'
      + '<div>כל הכבוד! ' + mathHtml(q).replace('?', String(U.answerOf(q))) + '</div>'
      + '<div class="mm-fb__sound" data-testid="feedback-sound">' + esc(soundLine('המנגינה התחברה וחזרה הביתה.')) + '</div></div>';
  }

  function renderFeedbackWrong(q, ctx) {
    const res = ctx.wrong ? 'wrong' : 'retry';
    let wrongText = '';
    if (ctx.wrong) {
      wrongText = '<div>עוד לא. נסו שוב — יש לכם עוד ניסיון.</div><div class="mm-fb__sound" data-testid="feedback-sound">' + esc(soundLine('רמז במוזיקה: מקשיבים שוב, לאט, והמנגינה עוד לא חוזרת הביתה.')) + '</div>';
    }
    return '<div class="mm-fb mm-fb--wrong" role="status" data-testid="feedback" data-result="' + res + '" data-audio="' + esc(state.audio || '') + '">'
      + wrongText + renderFeedbackHint(q);
  }

  function renderFeedbackRevealed(q) {
    return '<div class="mm-fb mm-fb--wrong" role="status" data-testid="feedback" data-result="revealed" data-audio="' + esc(state.audio || '') + '">'
      + '<div>התשובה היא <span class="ltr">' + U.answerOf(q) + '</span>. נתרגל את זה שוב בפעם הבאה.</div>'
      + '<div class="mm-fb__sound" data-testid="feedback-sound">' + esc(soundLine('כך נשמעת המנגינה עם התשובה.')) + '</div></div>';
  }

  function feedbackIdleText(ctx) {
    if (ctx.rhythm) return 'בחרו קצב ולחצו ״בדיקה״.';
    if (ctx.picks) return 'בחרו תשובה ולחצו ״בדיקה״.';
    return 'כתבו תשובה ולחצו ״בדיקה״.';
  }

  function renderFeedback(q, ctx) {
    if (ctx.right) return renderFeedbackRight(q);
    if (ctx.wrong || ctx.retry) return renderFeedbackWrong(q, ctx);
    if (ctx.revealed) return renderFeedbackRevealed(q);
    return '<div class="mm-idle">' + feedbackIdleText(ctx) + '</div>';
  }

  function renderChoiceButtons(q, locked) {
    const mod = q.choices.length === 4 ? ' mm-choices--4' : q.choices.length === 2 ? ' mm-choices--2' : '';
    const btns = q.choices.map(function (c, k) {
      const on = state.choice === c.id;
      const sym = c.sym ? '<span class="mm-choice__sym" aria-hidden="true">' + esc(c.sym) + '</span>' : '';
      return '<button type="button" class="mm-choice' + (on ? ' is-on' : '') + '" data-act="choose" data-choice="' + esc(c.id) + '" data-testid="choice-' + esc(c.id) + '" aria-pressed="' + on + '"' + (locked ? ' disabled' : '') + '>'
        + sym + '<span class="mm-choice__frac">' + esc(c.label) + '</span><span class="sr-only"> (מקש ' + (k + 1) + ')</span></button>';
    }).join('');
    return '<div class="mm-choices' + mod + '" role="group" aria-label="בחרו תשובה" data-testid="choices">' + btns + '</div>';
  }

  function renderRhythmChoices(locked) {
    const btns = M.CHOICES.map(function (c, k) {
      const on = state.choice === c.id;
      return '<button type="button" class="mm-choice' + (on ? ' is-on' : '') + '" data-act="choose" data-choice="' + c.id + '" data-testid="choice-' + c.id + '" aria-pressed="' + on + '"' + (locked ? ' disabled' : '') + '>'
        + '<span class="mm-choice__sym" aria-hidden="true">' + c.symbol + '</span><span>' + esc(c.he) + '</span><span class="ltr mm-choice__frac">' + c.fraction + '</span><span class="sr-only"> (מקש ' + (k + 1) + ')</span></button>';
    }).join('');
    return '<div class="mm-choices" role="group" aria-label="בחרו את הקצב שממלא את סוף התיבה" data-testid="choices">' + btns + '</div>';
  }

  function renderKeypad(locked) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clr', '0', 'del'];
    const btns = keys.map(function (k) {
      const isTool = k === 'del' || k === 'clr';
      const label = k === 'del' ? '⌫' : k === 'clr' ? 'נקה' : k;
      const aria = k === 'del' ? 'מחיקה' : k === 'clr' ? 'ניקוי' : k;
      return '<button type="button" class="mm-key' + (isTool ? ' mm-key--tool' : '') + '" data-act="key" data-key="' + k + '" data-testid="key-' + k + '" aria-label="' + aria + '"' + (locked ? ' disabled' : '') + '>' + label + '</button>';
    }).join('');
    return '<div class="mm-keypad" role="group" aria-label="מקלדת מספרים">' + btns + '</div>';
  }

  function renderInputControls(q, ctx) {
    if (q.kind === 'choice') return renderChoiceButtons(q, ctx.locked);
    if (ctx.rhythm) return renderRhythmChoices(ctx.locked);
    return renderKeypad(ctx.locked);
  }

  function renderTapBars(n, per) {
    let bars = '';
    const maxBars = Math.max(n, 1);
    for (let b = 0; b * per < maxBars; b++) {
      let dots = '';
      for (let j = 0; j < per; j++) {
        const i = b * per + j;
        const emptyCls = i >= n ? ' is-empty' : (j === 0 ? ' is-first' : '');
        dots += '<span class="mm-tap__dot' + emptyCls + '"></span>';
      }
      bars += '<span class="mm-tap__bar">' + dots + '</span>';
    }
    return bars;
  }

  function renderTapPad(q, ctx) {
    if (q.kind !== 'num' || !q.tap) return '';
    const per = q.tap.per || 4;
    const n = (ctx.empty || ctx.wrong) ? 0 : Math.min(TAP_MAX, Number(ctx.pending) || 0);
    const bars = renderTapBars(n, per);
    return '<div class="mm-card mm-tap" data-testid="tap-pad" data-count="' + n + '">'
      + '<div class="mm-music__head"><span class="mm-chip mm-chip--yellow">מנגנים את התשובה</span></div>'
      + '<p class="mm-sub">הקישו על התוף פעם אחת לכל פַּעֲמָה. אפשר גם לכתוב את המספר במקלדת.</p>'
      + '<div class="mm-tap__bars" dir="ltr" aria-hidden="true">' + bars + '</div>'
      + '<div class="mm-row-actions">'
      + '<button type="button" class="mm-btn mm-tap__drum" data-act="tap" data-testid="tap"' + (ctx.locked ? ' disabled' : '') + '>🥁 פַּעֲמָה</button>'
      + '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="untap" data-testid="untap" aria-label="להוריד פַּעֲמָה אחת"' + (ctx.locked || !n ? ' disabled' : '') + '>↶ פַּעֲמָה אחורה</button>'
      + '</div></div>';
  }

  function exerciseSubmitButton(ctx, isLast) {
    if (!ctx.locked) {
      return '<button type="button" class="mm-btn" data-act="check" data-testid="check"' + (ctx.empty ? ' disabled' : '') + '>בדיקה</button>';
    }
    let nextLabel = 'לתרגיל הבא ←';
    if (isLast) {
      if (state.preview) nextLabel = 'חזרה ללוח המורה ←';
      else if (hasChecks()) nextLabel = 'לבדיקה הקצרה ←';
      else nextLabel = 'לסיכום ←';
    }
    return '<button type="button" class="mm-btn mm-btn--mint" data-act="next" data-testid="next">' + nextLabel + '</button>';
  }

  function exerciseQuestionHead(q, legacy) {
    if (legacy) return mathHtml(q);
    const show = q.show ? '<span class="mm-show" aria-hidden="false">' + esc(q.show) + '</span>' : '';
    const expr = q.expr ? '<span class="ltr mm-expr">' + esc(q.expr) + '</span>' : '';
    return esc(q.q) + show + expr;
  }

  function exerciseKind(ctx) {
    if (ctx.rhythm) return 'rhythm';
    if (ctx.picks) return 'choice';
    return 'keypad';
  }

  function exerciseMusicCard(q, stage, legacy) {
    return legacy ? musicCard(q, stage) : scoreCard(q, stage);
  }

  // ---------------------------------------------------------------- the short exercise
  function beatsItem(q) { return KID.itemOf(q.id, U.questionText(q), U.answerOf(q)); }
  function beatsOn(q) { return shortOn() && q.kind !== 'rhythm' && KID.beatsFor(beatsItem(q)); }

  // After an answer: one word and the exercise solved. A first mistake is said by the strip itself.
  function shortFeedback(q, ctx) {
    const solved = mathHtml(q).replace('?', String(U.answerOf(q)));
    const audio = ' data-audio="' + esc(state.audio || '') + '"';
    if (ctx.right) return '<div class="mm-fb mm-fb--right" role="status" data-testid="feedback" data-result="right"' + audio + '>' + KID.SAY.right + ' ' + solved + '</div>';
    if (ctx.revealed) return '<div class="mm-fb mm-fb--wrong" role="status" data-testid="feedback" data-result="revealed"' + audio + '>' + KID.SAY.reveal + ' <span class="ltr">' + U.answerOf(q) + '</span></div>';
    const result = ctx.wrong ? 'wrong' : ctx.retry ? 'retry' : '';
    return result ? '<div class="sr-only" role="status" data-testid="feedback" data-result="' + result + '"' + audio + '>עוד לא</div>' : '';
  }

  function shortBar(q, ctx) {
    const fill = ctx.wrong || ctx.retry ? M.barFill(state.lastChoice).status : '';
    const say = fill === 'over' ? KID.SAY.barOver : fill ? KID.SAY.barShort : KID.SAY.bar;
    return KID.line(say, 'short-say', say === KID.SAY.bar ? KID.SAY.barRead : say) + barHtml(q, resolveRhythmShown(q, ctx.locked))
      + '<div class="mm-row-actions"><button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="replay" data-testid="replay">▶ לִשְׁמֹעַ</button></div>';
  }

  function viewExerciseShort(p, q) {
    const ctx = getExerciseContext(p, q);
    const n = UNIT.questions.length;
    return '<section class="mm-view mm-view--exercise mm-kid" data-testid="view-exercise" data-short="1" data-unit="' + esc(UNIT.id) + '" data-qid="' + q.id + '" data-kind="' + exerciseKind(ctx) + '"' + (state.preview ? ' data-preview="1"' : '') + '>'
      + topbar('תרגול', UNIT.title, '<span class="mm-badge" data-testid="star-count" aria-label="כוכבים">★ ' + firstTryCount(p) + '</span>')
      + (state.preview ? '<div class="mm-preview-bar" data-testid="preview-bar"><span>תצוגה מקדימה למורה — לא נשמר בדוח</span><button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="preview-exit" data-testid="preview-exit">חזרה ללוח</button></div>' : '')
      + '<div class="mm-progress"><span class="sr-only" data-testid="q-progress">תרגיל ' + (ctx.qi + 1) + ' מתוך ' + n + '</span><div class="mm-dots" aria-hidden="true">' + UNIT.questions.map(function (_, k) {
        return '<span class="mm-dot' + (k < ctx.qi ? ' is-done' : k === ctx.qi ? ' is-now' : '') + '"></span>';
      }).join('') + '</div></div>'
      + '<div class="mm-card mm-kid__card"><h2 class="mm-question" data-testid="q-text">' + mathHtml(q) + '</h2>'
      + (ctx.rhythm ? shortBar(q, ctx) : KID.pad(q.id)) + '</div>' + soundBack()
      + shortFeedback(q, ctx)
      + '<div class="mm-kid__answer"><div class="' + ctx.ansCls + '" aria-live="polite" data-testid="answer" aria-label="התשובה שלכם">' + esc(ctx.shownAnswer) + '</div>'
      + exerciseSubmitButton(ctx, ctx.qi === n - 1) + '</div>'
      + renderInputControls(q, ctx) + KID.toFull() + '</section>';
  }

  function viewExercise() {
    const q = currentQuestion();
    if (shortOn() && (q.kind === 'rhythm' || beatsOn(q))) return viewExerciseShort(currentProgress(), q);
    return withShortButton(viewExerciseFull());
  }

  // The strip lives between redraws, so it is put back into the page after each one.
  function placeBeats() {
    if (!KID) return;
    G.__mmAudioMuted = M.isMuted();
    if (state.view === 'lesson' && shortOn()) KID.mountPad(root, lessonBeats(), KID.SAY.lesson);
    else if (state.view === 'exercise' && shortOn()) KID.mountPad(root, beatsItem(currentQuestion()));
    else KID.drop();
  }

  // Short version: the strip answers a mistake with the beats, and only the closing chord is played here.
  function answerWithBeats(q) {
    G.__mmAudioMuted = M.isMuted();
    if (state.qState === 'wrong') { G.MM_BEAT_STEPS.answered(false); G.MM_BEAT_STEPS.help(); }
    else G.MM_BEAT_STEPS.answered(state.qState === 'right');
    if (state.qState !== 'right') { state.audio = M.isMuted() ? 'silent' : 'played'; return; }
    const chord = (isLegacyQ(q) ? M.plan(q, 'right') : S.plan(q.music, 'right').notes).filter(function (n) { return n.role === 'home'; });
    const first = chord.reduce(function (t, n) { return Math.min(t, n.at); }, Infinity);
    state.audio = M.play(q.id + ':right', chord.map(function (n) { return Object.assign({}, n, { at: n.at - first + 0.15 }); }));
  }

  function viewExerciseFull() {
    const p = currentProgress();
    const q = currentQuestion();
    const ctx = getExerciseContext(p, q);
    const isLast = ctx.qi === UNIT.questions.length - 1;
    const submit = exerciseSubmitButton(ctx, isLast);

    const dots = UNIT.questions.map(function (_, k) {
      return '<span class="mm-dot' + (k < ctx.qi ? ' is-done' : k === ctx.qi ? ' is-now' : '') + '"></span>';
    }).join('');

    const legacy = isLegacyQ(q);
    const qHead = exerciseQuestionHead(q, legacy);
    const previewBar = state.preview ? '<div class="mm-preview-bar" data-testid="preview-bar"><span>תצוגה מקדימה למורה — לא נשמר בדוח</span><button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="preview-exit" data-testid="preview-exit">חזרה ללוח</button></div>' : '';

    return '<section class="mm-view mm-view--exercise" data-testid="view-exercise" data-unit="' + esc(UNIT.id) + '" data-qid="' + q.id + '" data-kind="' + exerciseKind(ctx) + '"' + (state.preview ? ' data-preview="1"' : '') + '>'
      + topbar('תרגול', UNIT.title, '<span class="mm-badge" data-testid="star-count" aria-label="כוכבים">★ ' + firstTryCount(p) + '</span>')
      + previewBar
      + '<div class="mm-progress"><span class="mm-sub" data-testid="q-progress">תרגיל ' + (ctx.qi + 1) + ' מתוך ' + UNIT.questions.length + '</span><div class="mm-dots" aria-hidden="true">' + dots + '</div></div>' + extraNavHtml(UNIT, p)
      + '<div class="mm-card"><div class="mm-task__row"><span class="mm-chip" data-testid="q-topic">' + esc(ctx.topic.name) + '</span>' + curriculumBadge(q) + '</div>'
      + '<h2 class="mm-question' + (legacy ? '' : ' mm-question--text') + '" data-testid="q-text">' + qHead + '</h2>'
      + '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="narrate" data-q="' + esc(q.id) + '" data-testid="narration" hidden>🔊 הקראה</button></div>'
      + thinkHtml(q)
      + exerciseMusicCard(q, ctx.stage, legacy)
      + '<div class="' + ctx.ansCls + '" aria-live="polite" data-testid="answer" aria-label="התשובה שלכם">' + esc(ctx.shownAnswer) + '</div>'
      + renderFeedback(q, ctx) + whyHtml(q) + renderTapPad(q, ctx) + renderInputControls(q, ctx) + submit
      + '</section>';
  }

  function firstTryCount(p) {
    return Object.keys(p.results).filter(function (k) { return p.results[k].firstTry; }).length;
  }

  function prepostCheer(p) {
    const c = K.compare(p.pre, p.post);
    if (!c || c.change == null) return '';
    if (c.change > 0) return 'עליתם ב־' + c.change + ' — רואים שהתרגול עזר!';
    if (p.post && p.post.score === p.post.total) return 'הכול נכון גם לפני וגם אחרי — כל הכבוד!';
    return 'ממשיכים לתרגל — כל פעם קצת יותר.';
  }

  function sessionEndApi() {
    if (typeof G !== 'undefined' && G.MMPilotSessionEnd) return G.MMPilotSessionEnd;
    if (typeof globalThis !== 'undefined' && globalThis.MMPilotSessionEnd) return globalThis.MMPilotSessionEnd;
    if (typeof window !== 'undefined' && window.MMPilotSessionEnd) return window.MMPilotSessionEnd;
    try { return require('./sessionEnd.js'); } catch (e) { return null; }
  }

  function viewSessionEnd() {
    const api = sessionEndApi();
    const topicName = UNIT && UNIT.title ? UNIT.title : '';
    if (api && typeof api.renderSessionEnd === 'function') {
      return api.renderSessionEnd({ topicName: topicName });
    }
    return '<section class="mm-view" data-testid="view-session-end" data-screen="AG11"><h2>עבדת יפה היום.</h2></section>';
  }

  function viewSummary() {
    const p = currentProgress();
    const rep = U.topicReport(p.results);
    return '<section class="mm-view" data-testid="view-summary">'
      + topbar('סיימתם!', UNIT.title)
      + '<div class="mm-card" style="align-items:center;text-align:center"><div class="mm-stars" data-testid="summary-stars" aria-label="' + U.stars(p.results) + ' מתוך 3 כוכבים">' + starsText(U.stars(p.results)) + '</div>'
      + '<h2>כל הכבוד על היחידה!</h2><p class="mm-sub">' + firstTryCount(p) + ' מתוך ' + UNIT.questions.length + ' תרגילים נפתרו בניסיון הראשון</p></div>'
      + '<div class="mm-card"><h3>לפי נושא</h3><ul class="mm-gap-list">'
      + rep.map(function (t) {
        return '<li data-testid="summary-topic" data-topic="' + t.topic + '">' + esc(t.name) + ': ' + t.firstTry + ' מתוך ' + t.total + ' בניסיון ראשון'
          + (t.status === 'gap' ? ' — נתרגל עוד' : ' — מצוין') + '</li>';
      }).join('') + '</ul></div>'
      + (p.pre ? '<div class="mm-card mm-prepost" data-testid="summary-prepost"><h3>בדיקה בלי מוזיקה: לפני ואחרי</h3>' + prepostHtml(p, 'prepost')
        + '<p class="mm-sub">' + esc(prepostCheer(p)) + '</p></div>' : '')
      + '<div class="mm-saved" data-testid="saved">✓ ההתקדמות נשמרה במכשיר הזה. המורה יראה אותה בדוח.</div>'
      + '<button type="button" class="mm-btn" data-act="home" data-testid="home">חזרה למסך הבית</button>'
      + '</section>';
  }

  function teacherAssignmentsRenderer() {
    const storeObj = store || {};
    const rows = typeof storeObj.assignments === 'function' ? storeObj.assignments() : [];
    if (!rows.length) return '<p data-testid="no-assignments">עדיין לא הוקצו משימות.</p>';
    return '<div class="mm-table-wrap"><table class="mm-table" data-testid="assignments-table"><thead><tr><th scope="col">תלמיד/ה</th><th scope="col">משימה</th><th scope="col">הוקצתה</th><th scope="col">מצב</th></tr></thead><tbody>'
      + rows.map(function (a) {
        const s = accountById(a.studentId);
        const u = unitById(a.unitId) || UNITS[0];
        const st = unitStatus(store.progress(a.studentId, a.unitId), u);
        return '<tr data-testid="assignment-row" data-unit="' + esc(a.unitId) + '"><td>' + esc(s ? s.displayName : a.studentId) + '</td><td>' + esc(u.title) + '</td><td>' + esc(fmtDate(a.createdAt)) + '</td>'
          + '<td><span class="mm-chip' + (st.key === 'done' ? ' mm-chip--mint' : '') + '" data-testid="assignment-status" data-status="' + st.key + '">' + esc(st.text) + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function teacherAssignments() {
    return teacherAssignmentsRenderer();
  }

  function topicOf(unit, tid) { return U.topicsOf(unit).filter(function (t) { return t.id === tid; })[0] || {}; }

  function curriculumIdsHtml(unit, topicId) {
    return (topicOf(unit, topicId).curr || []).map(function (id) {
      return '<span class="mm-chip mm-chip--curr ltr" data-testid="report-curriculum">' + esc(id) + '</span>';
    }).join(' ');
  }

  // Class mode on this device: how many children share the student sign-in.
  function classModeCard() {
    if (typeof store.setClassSize !== 'function') return '';
    const size = classSize();
    let opts = '<option value="0"' + (size ? '' : ' selected') + '>כבוי — תלמיד/ה אחד/ת</option>';
    for (let n = 5; n <= (store.CLASS_MAX || 40); n += 5) opts += '<option value="' + n + '"' + (size === n ? ' selected' : '') + '>' + n + ' ילדים</option>';
    return '<form class="mm-card" data-testid="class-form" novalidate><h2>מצב כיתה במכשיר הזה</h2>'
      + '<p class="mm-sub">כמה ילדים מתרגלים בחשבון התלמיד במכשיר הזה. כל ילד/ה בוחר/ת מספר אחרי הכניסה, והתרגול, הבדיקות והדוח נשמרים לפי המספר. '
      + 'במכשיר לא נשמרים שמות: את הרשימה של מי קיבל איזה מספר שומרים על דף.</p>'
      + '<label class="mm-field">מספר הילדים<select name="size" data-testid="class-size">' + opts + '</select></label>'
      + '<button type="submit" class="mm-btn mm-btn--white mm-btn--small" data-testid="class-save">שמירה</button>'
      + '<div class="mm-status" aria-live="polite" data-testid="class-status" data-size="' + size + '">' + (size ? 'מצב כיתה פעיל: ' + size + ' ילדים.' : 'מצב כיתה כבוי.') + '</div>'
      + '</form>';
  }

  function isControlRow(r) {
    if (!r) return false;
    if (r.controlMode === true) return true;
    if (r.group === 'control') return true;
    if (r.post && r.post.group === 'control') return true;
    if (r.pre && r.pre.group === 'control') return true;
    return false;
  }

  function checkVizCandidate(candidate) {
    if (!candidate) return null;
    if (typeof candidate.renderComparativeBarChartHtml === 'function') return candidate;
    if (candidate.MMDataViz && typeof candidate.MMDataViz.renderComparativeBarChartHtml === 'function') {
      return candidate.MMDataViz;
    }
    return null;
  }

  function tryRequireViz() {
    const paths = ['../../src/lib/dataViz.js', '../src/lib/dataViz.js', './src/lib/dataViz.js'];
    for (let i = 0; i < paths.length; i++) {
      try { return require(paths[i]); } catch (e) {}
    }
    return null;
  }

  function dataVizApi() {
    const scopes = [typeof G !== 'undefined' ? G : null, typeof globalThis !== 'undefined' ? globalThis : null, typeof window !== 'undefined' ? window : null];
    for (let i = 0; i < scopes.length; i++) {
      const api = checkVizCandidate(scopes[i]);
      if (api) return api;
    }
    return tryRequireViz();
  }

  // Every student × unit with a check before, for the class summary and the CSV.
  function checkRows() {
    const rows = [];
    students().forEach(function (s) {
      UNITS.forEach(function (unit) {
        const p = store.progress(s.id, unit.id);
        if (p.pre) {
          const ctrl = isControlRow(p);
          const dateVal = (p.post && p.post.at) || (p.pre && p.pre.at) || p.completedAt || p.startedAt || null;
          rows.push({
            student: s.displayName,
            grade: s.grade || (unit && unit.grades) || '',
            date: dateVal,
            timestamp: dateVal,
            unit: unit.id,
            pre: p.pre,
            post: p.post || null,
            later: p.later || null,
            controlMode: ctrl,
            group: ctrl ? 'control' : 'intervention'
          });
        }
      });
    });
    return rows;
  }

  // MM-714: Cohen's d for the class improvement card (>10 students).
  function computeClassCohenD(rows, sum) {
    if (!rows) return null;
    const s = sum || (typeof K.classSummary === 'function' ? K.classSummary(rows) : null);
    if (!s) return null;
    if (!s.all) return null;
    if (s.all.children <= 10) return null;
    const Stats = G.MMPilotAnalyticsStats;
    if (!Stats) return null;
    if (typeof Stats.calculatePooledStd !== 'function') return null;
    if (typeof Stats.calculateCohensD !== 'function') return null;
    try {
      function isPrePostPair(r) {
        if (!r || !r.pre || !r.post) return false;
        return !!(r.pre.total && r.post.total);
      }
      const pairs = rows.filter(isPrePostPair);
      if (pairs.length < 2) return null;
      const preScores = pairs.map(function (r) { return (r.pre.score / r.pre.total) * 100; });
      const postScores = pairs.map(function (r) { return (r.post.score / r.post.total) * 100; });
      const pooledStd = Stats.calculatePooledStd(postScores, preScores);
      if (pooledStd == null) return null;
      return Stats.calculateCohensD(s.all.post, s.all.pre, pooledStd);
    } catch (e) {
      return null;
    }
  }

  function formatGainSign(v) { return (v > 0 ? '+' : '') + v; }

  function classGainSummaryHtml(a, cohenD, effectCls) {
    const clsText = effectCls ? ' (' + effectCls + ')' : '';
    const dDisplay = cohenD != null ? ' גודל אפקט (לפני־אחרי) <span class="ltr">d = ' + cohenD + '</span>' + clsText + '.' : '';
    const childWord = a.children === 1 ? 'ילד/ה' : 'ילדים';
    return '<p data-testid="class-gain-all" data-n="' + a.n + '" data-children="' + a.children + '" data-gain="' + a.gain + '">'
      + '<strong>' + a.children + '</strong> ' + childWord + ', <strong>' + a.n + '</strong> זוגות של לפני ואחרי: ממוצע <span class="ltr">' + a.pre + '%</span> לפני ו־<span class="ltr">' + a.post + '%</span> אחרי, '
      + 'שינוי של <strong class="ltr">' + formatGainSign(a.gain) + '</strong> נקודות אחוז. השתפרו ' + a.improved + ', ללא שינוי ' + a.same + ', ירדו ' + a.declined + '.'
      + dDisplay + '</p>';
  }

  function classGainTableHtml(byUnit) {
    const rows = byUnit.map(function (u) {
      const uObj = unitById(u.unit);
      const title = uObj ? uObj.title : u.unit;
      return '<tr data-testid="class-gain-row" data-unit="' + esc(u.unit) + '" data-gain="' + u.gain + '"><th scope="row">' + esc(title) + '</th><td>' + u.n + '</td>'
        + '<td><span class="ltr">' + u.pre + '%</span></td><td><span class="ltr">' + u.post + '%</span></td><td><strong class="ltr">' + formatGainSign(u.gain) + '</strong></td></tr>';
    }).join('');
    return '<div class="mm-table-wrap"><table class="mm-table" data-testid="class-gain-table"><thead><tr><th scope="col">יחידה</th><th scope="col">זוגות</th><th scope="col">לפני</th><th scope="col">אחרי</th><th scope="col">שינוי</th></tr></thead><tbody>'
      + rows + '</tbody></table></div>';
  }

  function classGainLaterHtml(a) {
    if (a.laterN) {
      return '<p data-testid="class-gain-later" data-n="' + a.laterN + '" data-later="' + a.later + '">בדיקת המשך אחרי שבוע, ב־' + a.laterN + ' זוגות: <span class="ltr">' + a.laterPost + '%</span> מיד אחרי היחידה, <span class="ltr">' + a.later + '%</span> אחרי שבוע.</p>';
    }
    return '<p class="mm-sub" data-testid="class-gain-later-none">בדיקת המשך נפתחת לכל ילד/ה ' + (K.LATER_DAYS || 7) + ' ימים אחרי הבדיקה שאחרי, עם אותן שאלות, כדי לראות מה נשאר.</p>';
  }

  function classGainCompareHtml(rows) {
    const comp = (S && typeof S.compareGroups === 'function') ? S.compareGroups(rows) : null;
    if (!comp || !comp.hasBothGroups) return '';
    return '<p data-testid="class-gain-compare" data-music-gain="' + comp.music.gainMean + '" data-control-gain="' + comp.control.gainMean + '" data-net="' + comp.netGain + '">'
      + 'שיפור ממוצע בקבוצת המוזיקה: ' + formatGainSign(comp.music.gainMean) + ' נקודות; בקבוצת ההשוואה: ' + formatGainSign(comp.control.gainMean) + ' נקודות; הפרש נטו: ' + formatGainSign(comp.netGain) + ' נקודות.'
      + '</p>';
  }

  function getEffectClassification(cohenD) {
    if (cohenD == null || !G.MMPilotAnalyticsStats || typeof G.MMPilotAnalyticsStats.classifyEffectSize !== 'function') return null;
    return G.MMPilotAnalyticsStats.classifyEffectSize(cohenD);
  }

  function classGainBodyHtml(sum, rows) {
    if (!sum.all.n) {
      const emptyMsg = sum.started ? 'יש בדיקות לפני, אבל עוד אין תלמיד/ה שעשה/תה גם את הבדיקה אחרי.' : 'אין עדיין בדיקות במכשיר הזה.';
      return '<p class="mm-sub" data-testid="class-gain-empty">' + emptyMsg + '</p>';
    }
    const a = sum.all;
    const cohenD = computeClassCohenD(rows, sum);
    const effectCls = getEffectClassification(cohenD);
    const ceilingNote = a.ceiling ? '<p class="mm-sub">' + a.ceiling + ' מהזוגות התחילו עם הכול נכון כבר לפני, ולכן לא יכלו להראות שיפור.</p>' : '';
    return classGainSummaryHtml(a, cohenD, effectCls)
      + classGainLaterHtml(a)
      + classGainTableHtml(sum.byUnit)
      + ceilingNote
      + classGainCompareHtml(rows);
  }

  // How much the class improved on the checks without music, and what that does
  // and does not show. The numbers are percent of the check items answered right.
  function classGainCard() {
    if (typeof K.classSummary !== 'function') return '';
    const rows = checkRows();
    const sum = K.classSummary(rows);
    const body = classGainBodyHtml(sum, rows);
    const smallClassNote = (sum.all.n && sum.all.children < 10) ? ' עם פחות מ־10 ילדים התוצאה עוד לא יציבה, גם כשיש הרבה יחידות.' : '';
    const exportBtn = rows.length ? '<div class="mm-row-actions"><button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="export-checks" data-testid="export-checks">הורדת הנתונים לגיליון (CSV)</button></div>' : '';
    return '<div class="mm-card" data-testid="class-gain"><h3>כמה הכיתה השתפרה? בדיקה בלי מוזיקה, לפני ואחרי</h3>' + body
      + '<p class="mm-sub" data-testid="class-gain-limits">מה זה לא מראה: אין כאן קבוצת השוואה, כל בדיקה היא 2–3 שאלות, והבדיקה אחרי נעשית מיד בסוף היחידה. '
      + 'שיפור כאן יכול לבוא גם מעצם התרגול. כדי לדעת כמה המוזיקה עצמה תורמת, משווים לכיתה דומה שמתרגלת את אותו חומר בלי מוזיקה, באותו זמן, עם אותן בדיקות.'
      + smallClassNote + '</p>'
      + exportBtn
      + '</div>';
  }

  // MM-AUTO-752: Comparison dashboard: intervention (music) vs control group
  function comparisonDashboardCard() {
    const rows = checkRows();
    const comp = (S && typeof S.compareGroups === 'function')
      ? S.compareGroups(rows)
      : null;
    if (!comp) return '';

    const dv = dataVizApi();
    const chartHtml = (dv && typeof dv.renderComparativeBarChartHtml === 'function')
      ? dv.renderComparativeBarChartHtml(comp.chartSpec)
      : (dv && typeof dv.renderBarChartHtml === 'function' ? dv.renderBarChartHtml(comp.chartSpec) : '');

    const sign = function (v) { return (v > 0 ? '+' : '') + v; };

    let contentHtml = '';
    const m = comp.music;
    const c = comp.control;

    if (!m.totalCount && !c.totalCount) {
      contentHtml = '<p class="mm-sub" data-testid="comparison-empty">עדיין אין בדיקות במכשיר זה.</p>';
    } else {
      const netDisplay = comp.netGain != null ? sign(comp.netGain) + ' נקודות' : '—';
      const dDisplay = comp.cohenD != null ? 'd = ' + comp.cohenD + (comp.effectClassification ? ' (' + comp.effectClassification + ')' : '') : '—';

      contentHtml = '<div class="mm-comparison-metrics" data-testid="comparison-metrics">'
        + '<div class="mm-metric-box mm-metric-box--highlight" data-testid="comparison-net-gain"><span class="mm-metric-box__num ltr">' + esc(netDisplay) + '</span><span class="mm-metric-box__label">הפרש שיפור נטו</span></div>'
        + '<div class="mm-metric-box" data-testid="comparison-cohen-d"><span class="mm-metric-box__num ltr">' + esc(dDisplay) + '</span><span class="mm-metric-box__label">גודל אפקט Cohen d</span></div>'
        + '<div class="mm-metric-box" data-testid="comparison-music-stats"><span class="mm-metric-box__num ltr">' + (m.gainMean != null ? sign(m.gainMean) + '%' : '—') + '</span><span class="mm-metric-box__label">שיפור קבוצת מוזיקה (' + m.n + ' תלמידים)</span></div>'
        + '<div class="mm-metric-box" data-testid="comparison-control-stats"><span class="mm-metric-box__num ltr">' + (c.gainMean != null ? sign(c.gainMean) + '%' : '—') + '</span><span class="mm-metric-box__label">שיפור קבוצת ביקורת (' + c.n + ' תלמידים)</span></div>'
        + '</div>'
        + '<div class="mm-table-wrap"><table class="mm-table mm-table--comparison" data-testid="comparison-table"><thead><tr><th scope="col">שלב המדידה</th><th scope="col">קבוצת מוזיקה</th><th scope="col">קבוצת ביקורת</th><th scope="col">הפרש</th></tr></thead><tbody>'
        + '<tr><th scope="row">ממוצע לפני</th><td><span class="ltr">' + (m.preMean != null ? m.preMean + '%' : '—') + '</span></td><td><span class="ltr">' + (c.preMean != null ? c.preMean + '%' : '—') + '</span></td><td><span class="ltr">' + (m.preMean != null && c.preMean != null ? sign(Math.round((m.preMean - c.preMean) * 10) / 10) : '—') + '</span></td></tr>'
        + '<tr><th scope="row">ממוצע אחרי</th><td><span class="ltr">' + (m.postMean != null ? m.postMean + '%' : '—') + '</span></td><td><span class="ltr">' + (c.postMean != null ? c.postMean + '%' : '—') + '</span></td><td><span class="ltr">' + (m.postMean != null && c.postMean != null ? sign(Math.round((m.postMean - c.postMean) * 10) / 10) : '—') + '</span></td></tr>'
        + '<tr><th scope="row">בדיקת מעקב (שבוע)</th><td><span class="ltr">' + (m.laterMean != null ? m.laterMean + '%' + (m.laterN ? ' (' + m.laterN + ' זוגות)' : '') : 'עוד לא') + '</span></td><td><span class="ltr">' + (c.laterMean != null ? c.laterMean + '%' + (c.laterN ? ' (' + c.laterN + ' זוגות)' : '') : 'עוד לא') + '</span></td><td><span class="ltr">' + (m.laterMean != null && c.laterMean != null ? sign(Math.round((m.laterMean - c.laterMean) * 10) / 10) : '—') + '</span></td></tr>'
        + '<tr><th scope="row"><strong>שיפור ממוצע</strong></th><td><strong class="ltr">' + (m.gainMean != null ? sign(m.gainMean) + '%' : '—') + '</strong></td><td><strong class="ltr">' + (c.gainMean != null ? sign(c.gainMean) + '%' : '—') + '</strong></td><td><strong class="ltr">' + esc(netDisplay) + '</strong></td></tr>'
        + '</tbody></table></div>'
        + (chartHtml ? '<div class="mm-comparison-chart-wrap" data-testid="comparison-chart">' + chartHtml + '</div>' : '');
    }

    return '<div class="mm-card mm-comparison-card" data-testid="comparison-dashboard">'
      + '<h3>לוח השוואת ניסוי מול ביקורת (קבוצת מוזיקה מול ביקורת)</h3>'
      + '<p class="mm-sub">השוואה מדעית מבוקרת: תלמידים שתרגלו עם מוזיקה מול קבוצת ביקורת שתרגלה את אותם תרגילים ובדיקות בלי צלילים. כולל ממוצעי לפני, אחרי ומעקב שבוע, שיפור נטו ומדד Cohen d.</p>'
      + contentHtml
      + '</div>';
  }

  // MM-AUTO-767: Aggregated classroom pilot report and processed weekly retention metrics (no PII)
  const aggregatedReportFilters = {
    grade: '',
    dateFrom: '',
    dateTo: ''
  };

  function aggregatedReportCard() {
    const rawRows = checkRows();
    const S = (typeof G !== 'undefined' && G.MMPilotScore) || (typeof MMPilotScore !== 'undefined' ? MMPilotScore : null);
    if (!S || typeof S.computeAggregatedReport !== 'function') return '';

    const report = S.computeAggregatedReport(rawRows, aggregatedReportFilters);
    const dv = dataVizApi();

    const sign = function (v) { return (v > 0 ? '+' : '') + v; };

    // Filter controls
    const allGrades = ['א', 'ב', 'ג'];
    const gradeOptions = ['<option value="">כל הכיתות</option>'].concat(allGrades.map(function (g) {
      const sel = aggregatedReportFilters.grade === g ? ' selected' : '';
      return '<option value="' + esc(g) + '"' + sel + '>כיתה ' + esc(g) + '׳</option>';
    })).join('');

    const filtersHtml = '<div class="mm-report-filters" data-testid="aggregated-report-filters">'
      + '<label class="mm-filter-field">כיתה: '
      + '<select data-testid="report-filter-grade" id="mm-rep-grade">' + gradeOptions + '</select>'
      + '</label>'
      + '<label class="mm-filter-field">מתאריך: '
      + '<input type="date" data-testid="report-filter-date-from" id="mm-rep-date-from" value="' + esc(aggregatedReportFilters.dateFrom || '') + '">'
      + '</label>'
      + '<label class="mm-filter-field">עד תאריך: '
      + '<input type="date" data-testid="report-filter-date-to" id="mm-rep-date-to" value="' + esc(aggregatedReportFilters.dateTo || '') + '">'
      + '</label>'
      + '<button type="button" class="mm-btn mm-btn--small" data-act="filter-report" data-testid="report-filter-apply">סינון</button>'
      + '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="reset-report-filter" data-testid="report-filter-reset">איפוס סינון</button>'
      + '</div>';

    const actionsHtml = '<div class="mm-report-actions">'
      + '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="print-aggregated-report" data-testid="print-aggregated-report">🖨️ הדפסת דוח מסכם נקי</button>'
      + '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="export-clean-report" data-testid="export-clean-report">📥 ייצוא דוח נקי (CSV ללא PII)</button>'
      + '</div>';

    let bodyHtml = '';
    if (!report.hasData) {
      bodyHtml = '<p class="mm-sub" data-testid="aggregated-report-empty">אין נתוני בדיקות תואמים לסינון שנבחר.</p>';
    } else {
      const comp = report.comparison;
      const m = comp.music;
      const c = comp.control;
      const ret = report.retention;

      const netGainDisplay = comp.netGain != null ? sign(comp.netGain) + ' נקודות' : '—';
      const cohenDDisplay = comp.cohenD != null ? 'd = ' + comp.cohenD + (comp.effectClassification ? ' (' + comp.effectClassification + ')' : '') : '—';
      const mRetDisplay = ret.music.retentionRate != null ? ret.music.retentionRate + '%' : '—';
      const cRetDisplay = ret.control.retentionRate != null ? ret.control.retentionRate + '%' : '—';
      const netRetDisplay = ret.netRetentionRate != null ? sign(ret.netRetentionRate) + '%' : '—';

      const metricsHtml = '<div class="mm-comparison-metrics" data-testid="aggregated-metrics">'
        + '<div class="mm-metric-box mm-metric-box--highlight" data-testid="metric-net-gain"><span class="mm-metric-box__num ltr">' + esc(netGainDisplay) + '</span><span class="mm-metric-box__label">שיפור נטו (ניסוי מול ביקורת)</span></div>'
        + '<div class="mm-metric-box" data-testid="metric-cohen-d"><span class="mm-metric-box__num ltr">' + esc(cohenDDisplay) + '</span><span class="mm-metric-box__label">גודל אפקט Cohen d</span></div>'
        + '<div class="mm-metric-box" data-testid="metric-music-retention"><span class="mm-metric-box__num ltr">' + esc(mRetDisplay) + '</span><span class="mm-metric-box__label">שימור שבועי ניסוי (מוזיקה)</span></div>'
        + '<div class="mm-metric-box" data-testid="metric-control-retention"><span class="mm-metric-box__num ltr">' + esc(cRetDisplay) + '</span><span class="mm-metric-box__label">שימור שבועי ביקורת</span></div>'
        + '<div class="mm-metric-box" data-testid="metric-net-retention"><span class="mm-metric-box__num ltr">' + esc(netRetDisplay) + '</span><span class="mm-metric-box__label">הפרש שימור נטו</span></div>'
        + '</div>';

      const tableHtml = '<div class="mm-table-wrap"><table class="mm-table mm-table--comparison" data-testid="aggregated-summary-table"><thead><tr>'
        + '<th scope="col">מדד</th><th scope="col">קבוצת ניסוי (מוזיקה)</th><th scope="col">קבוצת ביקורת</th><th scope="col">הפרש נטו</th></tr></thead><tbody>'
        + '<tr><th scope="row">מספר זוגות נבדקים</th><td>' + m.n + '</td><td>' + c.n + '</td><td>' + (m.n - c.n) + '</td></tr>'
        + '<tr><th scope="row">הצלחה לפני היחידה</th><td><span class="ltr">' + (m.preMean != null ? m.preMean + '%' : '—') + '</span></td><td><span class="ltr">' + (c.preMean != null ? c.preMean + '%' : '—') + '</span></td><td><span class="ltr">' + (m.preMean != null && c.preMean != null ? sign(Math.round((m.preMean - c.preMean) * 10) / 10) + '%' : '—') + '</span></td></tr>'
        + '<tr><th scope="row">הצלחה מיד אחרי היחידה</th><td><span class="ltr">' + (m.postMean != null ? m.postMean + '%' : '—') + '</span></td><td><span class="ltr">' + (c.postMean != null ? c.postMean + '%' : '—') + '</span></td><td><span class="ltr">' + (m.postMean != null && c.postMean != null ? sign(Math.round((m.postMean - c.postMean) * 10) / 10) + '%' : '—') + '</span></td></tr>'
        + '<tr><th scope="row">שיפור ממוצע (לפני מול אחרי)</th><td><strong class="ltr">' + (m.gainMean != null ? sign(m.gainMean) + '%' : '—') + '</strong></td><td><strong class="ltr">' + (c.gainMean != null ? sign(c.gainMean) + '%' : '—') + '</strong></td><td><strong class="ltr">' + esc(netGainDisplay) + '</strong></td></tr>'
        + '<tr><th scope="row">הצלחה שבוע אחרי (מעקב)</th><td><span class="ltr">' + (m.laterMean != null ? m.laterMean + '%' + (m.laterN ? ' (' + m.laterN + ' זוגות)' : '') : 'עוד לא') + '</span></td><td><span class="ltr">' + (c.laterMean != null ? c.laterMean + '%' + (c.laterN ? ' (' + c.laterN + ' זוגות)' : '') : 'עוד לא') + '</span></td><td><span class="ltr">' + (m.laterMean != null && c.laterMean != null ? sign(Math.round((m.laterMean - c.laterMean) * 10) / 10) + '%' : '—') + '</span></td></tr>'
        + '<tr><th scope="row"><strong>מדד שימור שבועי (מעקב מול אחרי)</strong></th><td><strong class="ltr">' + esc(mRetDisplay) + '</strong></td><td><strong class="ltr">' + esc(cRetDisplay) + '</strong></td><td><strong class="ltr">' + esc(netRetDisplay) + '</strong></td></tr>'
        + '</tbody></table></div>';

      const retentionNoteHtml = '<p class="mm-sub" data-testid="aggregated-retention-text">' + esc(ret.summaryText) + '</p>';

      let distChartHtml = '';
      if (dv && typeof dv.renderDistributionChartHtml === 'function') {
        distChartHtml = dv.renderDistributionChartHtml(report.distribution);
      }

      bodyHtml = metricsHtml + tableHtml + retentionNoteHtml + (distChartHtml ? '<div class="mm-distribution-chart-wrap" data-testid="aggregated-distribution-wrap">' + distChartHtml + '</div>' : '');
    }

    return '<div class="mm-card mm-aggregated-report" data-testid="aggregated-pilot-report">'
      + '<h3>דוח השוואה כיתתי ומדדי שימור שבועיים מעובדים למורה</h3>'
      + '<p class="mm-sub">דוח מסכם מעובד ונקי ממידע מזהה (ללא PII). השוואה בין קבוצת ניסוי (מוזיקה) לקבוצת ביקורת לפני היחידה, מיד אחריה וכעבור שבוע, עם גרף התפלגות שיפור ואפשרויות סינון, הדפסה וייצוא נקי.</p>'
      + filtersHtml
      + actionsHtml
      + bodyHtml
      + '</div>';
  }

  // The check results as a CSV file on this device (nothing is sent anywhere).
  function exportChecks() {
    if (typeof K.toCsv !== 'function') return;
    const rows = checkRows();
    if (typeof G.MMPilotExportValidator?.validateExportDataset === 'function') {
      const res = G.MMPilotExportValidator.validateExportDataset(rows);
      if (res && !res.valid) {
        const firstErrors = (res.errors || []).slice(0, 5).join('\n');
        const alertMsg = `לא ניתן לייצא את הנתונים עקב שגיאות אימות:\n${firstErrors}`;
        if (typeof G.alert === 'function') {
          G.alert(alertMsg);
        }
        return;
      }
    }
    const csv = K.toCsv(rows);
    try {
      const blob = new G.Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
      const a = G.document.createElement('a');
      a.href = G.URL.createObjectURL(blob);
      a.download = 'melodymath-checks-' + new Date().toISOString().slice(0, 10) + '.csv';
      a.setAttribute('data-testid', 'export-link');
      G.document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { G.URL.revokeObjectURL(a.href); }, 1000);
    } catch (e) { /* no download in this browser */ }
  }

  // Per student, per unit with any data on this device: the before/after check
  // (without music), the report by topic, and the gaps with a suggestion.
  function studentPrepostHtml(c) {
    if (!c || !c.pre) return '';
    const changeHtml = c.change != null ? ' · <strong data-testid="report-change">' + esc(changeText(c)) + '</strong>' : '';
    const changeAttr = c.change != null ? ' data-change="' + c.change + '"' : '';
    return '<p class="mm-prepost-line" data-testid="report-prepost" data-pre="' + esc(c.pre) + '" data-post="' + esc(c.post || '') + '"' + changeAttr + '>'
      + 'בדיקה בלי מוזיקה: לפני <span class="ltr">' + esc(c.pre) + '</span> · אחרי <span class="ltr">' + esc(c.post || '—') + '</span>'
      + changeHtml + '</p>';
  }

  function studentTopicRowsHtml(unit, rep) {
    return rep.map(function (t) {
      const pct = t.rate == null ? 0 : Math.round(t.rate * 100);
      const label = t.status === 'gap' ? 'פער' : (t.status === 'ok' ? 'שולט/ת' : 'טרם');
      const chipCls = t.status === 'gap' ? ' mm-chip--rust' : (t.status === 'ok' ? ' mm-chip--mint' : '');
      const meterCls = t.status === 'gap' ? ' is-gap' : '';
      return '<tr data-testid="report-row" data-topic="' + t.topic + '" data-status="' + t.status + '">'
        + '<th scope="row">' + esc(t.name) + '</th><td>' + curriculumIdsHtml(unit, t.topic) + '</td><td><span class="ltr">' + t.done + '/' + t.total + '</span></td>'
        + '<td><div style="display:flex;align-items:center;gap:6px"><div class="mm-meter' + meterCls + '" role="img" aria-label="' + pct + ' אחוז"><span style="width:' + pct + '%"></span></div><span class="ltr" data-testid="report-pct">' + pct + '%</span></div></td>'
        + '<td><span class="mm-chip' + chipCls + '" data-testid="report-status">' + label + '</span></td></tr>';
    }).join('');
  }

  function studentGapsHtml(unit, gapRows) {
    if (!gapRows.length) return '<p data-testid="no-gaps">לא נמצאו פערים ביחידה הזו.</p>';
    const items = gapRows.map(function (t) {
      const tp = topicOf(unit, t.topic);
      const currList = (tp.curr || []).join(', ');
      return '<li data-testid="gap" data-topic="' + t.topic + '"><strong>' + esc(t.name) + '</strong> (<span class="ltr">' + esc(currList) + '</span>) — ' + t.firstTry + ' מתוך ' + t.done + ' בניסיון ראשון. הצעה: ' + esc(tp.advice || '') + '</li>';
    }).join('');
    return '<ul class="mm-gap-list" data-testid="gaps">' + items + '</ul>';
  }

  function studentUnitBlockHtml(s, unit) {
    const p = store.progress(s.id, unit.id);
    const rep = U.topicReport(p.results, unit);
    const any = rep.some(function (t) { return t.done; });
    if (!any && !p.pre) return '';
    const gapRows = rep.filter(function (t) { return t.status === 'gap'; });
    const c = K.compare(p.pre, p.post);
    let b = '<div class="mm-report-unit" data-testid="report-unit" data-unit="' + esc(unit.id) + '">'
      + '<div class="mm-task__row"><h4>' + esc(unit.title) + '</h4><span class="mm-chip" data-testid="report-unit-status">' + esc(unitStatus(p, unit).text) + '</span></div>'
      + studentPrepostHtml(c);
    if (!any) return b + '<p class="mm-sub">התרגילים עוד לא התחילו.</p></div>';
    b += '<div class="mm-table-wrap"><table class="mm-table" data-testid="report-table"><thead><tr><th scope="col">נושא</th><th scope="col">בתוכנית</th><th scope="col">נענו</th><th scope="col">נכון בניסיון ראשון</th><th scope="col">מצב</th></tr></thead><tbody>'
      + studentTopicRowsHtml(unit, rep) + '</tbody></table></div>'
      + '<h5 style="margin:6px 0 0;font-size:15px">פערים</h5>'
      + studentGapsHtml(unit, gapRows)
      + '</div>';
    return b;
  }

  function teacherReport() {
    return students().map(function (s) {
      const head = '<div class="mm-card" data-testid="report-student" data-student="' + esc(s.id) + '">'
        + '<div class="mm-task__row"><h3>' + esc(s.displayName) + '</h3></div>';
      const blocks = UNITS.map(function (unit) { return studentUnitBlockHtml(s, unit); }).join('');
      if (!blocks && s.child) return '';
      if (!blocks) return head + '<p data-testid="report-empty">אין עדיין תוצאות. הן יופיעו כאן אחרי שהתלמיד/ה יתרגל/תתרגל במכשיר הזה.</p></div>';
      return head + blocks + '</div>';
    }).join('');
  }

  // MM-610: every grades 1–3 topic of the official programme (read from
  // src/lib/curriculum.js by js/coverage.js) → covered or not, with links that
  // open each exercise as a teacher preview (nothing is saved to the report).
  function coverageMapCard() {
    const m = COV.map();
    const byGrade = {};
    m.rows.forEach(function (r) { if (!byGrade[r.grade]) byGrade[r.grade] = []; byGrade[r.grade].push(r); });
    return '<div class="mm-card" data-testid="coverage-map"><h2>מפת כיסוי: כל נושאי כיתות א׳–ו׳</h2>'
      + '<p class="mm-sub" data-testid="coverage-summary" data-covered="' + m.covered + '" data-total="' + m.total + '"><strong>' + m.covered + ' מתוך ' + m.total + '</strong> הנושאים של כיתות א׳–ו׳ בתוכנית משרד החינוך מתורגלים בהדגמה, בכל תרגיל עם מוזיקה ועם הסבר «למה». הרשימה נקראת מ־<span class="ltr">src/lib/curriculum.js</span>. תרגול בהדגמה לא אומר שהנושא כולו נלמד. לחיצה על תרגיל פותחת אותו בתצוגה מקדימה.</p>'
      + Object.keys(byGrade).map(function (g) {
        return '<h3 class="mm-cov-grade">כיתה ' + esc(g) + '׳</h3><ul class="mm-cov-list">' + byGrade[g].map(function (r) {
          const ok = r.status === 'covered';
          return '<li class="mm-cov-row" data-testid="coverage-map-row" data-topic-id="' + esc(r.id) + '" data-status="' + r.status + '">'
            + '<div class="mm-cov-row__head"><span class="mm-chip mm-chip--curr ltr">' + esc(r.id) + '</span> <strong>' + esc(r.topic) + '</strong> '
            + '<span class="mm-chip ' + (ok ? 'mm-chip--mint' : 'mm-chip--rust') + '" data-testid="coverage-map-status">' + (ok ? 'מכוסה' : 'לא מכוסה') + '</span></div>'
            + (ok ? r.units.map(function (u) {
              const unit = unitById(u.id);
              return '<div class="mm-cov-unit"><span class="mm-sub">' + esc(u.title) + ':</span> ' + u.questions.map(function (qid) {
                const n = unit ? unit.questions.findIndex(function (q) { return q.id === qid; }) + 1 : 0;
                return '<a class="mm-ex-link" href="#preview/' + esc(u.id) + '/' + esc(qid) + '" data-act="preview" data-unit="' + esc(u.id) + '" data-q="' + esc(qid) + '" data-testid="coverage-ex-link" aria-label="תצוגה מקדימה: ' + esc(u.title) + ', תרגיל ' + n + '">תרגיל ' + n + '</a>';
              }).join('') + '</div>';
            }).join('') : '')
            + '</li>';
        }).join('') + '</ul>';
      }).join('')
      + '</div>';
  }

  // The demo's units: what each musical skill builds, and a preview link.
  function unitsCard() {
    return '<div class="mm-card" data-testid="units-card"><h2>יחידות ההדגמה: איזו מיומנות מוזיקלית בונה איזו מיומנות מתמטית</h2>'
      + '<p class="mm-sub">' + UNITS.length + ' יחידות, ' + UNITS.reduce(function (n, u) { return n + u.questions.length; }, 0) + ' תרגילים. בכל יחידה בדיקה קצרה בלי מוזיקה לפני ואחרי. המקורות מתוך <span class="ltr">docs/research/MM-503-music.md</span> ו־<span class="ltr">docs/RESEARCH.md</span>; MelodyMath עצמו עוד לא נבדק בניסוי.</p>'
      + '<ul class="mm-unit-list">' + UNITS.map(function (u) {
        return '<li class="mm-unit-skill" data-testid="unit-skill-row" data-unit="' + esc(u.id) + '"><div class="mm-task__row"><h3>' + esc(u.title) + ' <span class="mm-sub">· כיתות ' + esc(u.grades) + ' · ' + u.questions.length + ' תרגילים</span></h3>'
          + '<a class="mm-ex-link" href="#preview/' + esc(u.id) + '/' + esc(u.questions[0].id) + '" data-act="preview" data-unit="' + esc(u.id) + '" data-q="' + esc(u.questions[0].id) + '" data-testid="unit-preview-link">תצוגה מקדימה</a></div>'
          + skillHtml(u, 'unit-skill') + '</li>';
      }).join('') + '</ul></div>';
  }

  // Which official topics the unit practises: the rows come from src/lib/curriculum.js
  // (topic id, grade, name, the verbatim quote and its page in the Ministry PDF).
  // MM-610: kept for "סופרים צלילים" (with quotes and PDF pages), under the full map.
  function coverageCard() {
    const LU = UNITS[0];
    const read = G.SOURCE_READ ? ' (נקרא ב־' + G.SOURCE_READ + ')' : '';
    const rows = Object.keys(U.TOPICS).map(function (tid) {
      const qs = LU.questions.filter(function (q) { return q.topic === tid; });
      const curr = (CURRICULUM[tid] || []).map(curriculumRow).filter(Boolean);
      return '<tr data-testid="coverage-row" data-topic="' + tid + '">'
        + '<th scope="row">' + esc(U.TOPICS[tid].name) + '<div class="mm-sub">' + qs.length + ' ' + (qs.length === 1 ? 'תרגיל' : 'תרגילים') + ' · ' + esc(qs.map(function (q) { return U.questionText(q).replace(' = ?', '').replace(' + ? = 1', ' + ?'); }).join(' · ')) + '</div></th>'
        + '<td>' + (curr.length ? curr.map(function (r) {
          return '<div class="mm-curr" data-testid="coverage-topic" data-topic-id="' + esc(r.id) + '">'
            + '<span class="mm-chip mm-chip--curr ltr">' + esc(r.id) + '</span> <strong>כיתה ' + esc(r.grade) + '׳ · ' + esc(r.strand) + ':</strong> ' + esc(r.topic)
            + (r.quote ? '<div class="mm-quote">ציטוט מהתוכנית: «' + esc(r.quote) + '»</div>' : '')
            + '<a class="mm-link" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer" data-testid="coverage-source">' + esc(r.file) + (r.page ? ', עמ׳ ' + r.page : '') + '</a>'
            + '</div>';
        }).join('') : '<span class="mm-sub">—</span>')
        + (CURRICULUM_NOTE[tid] ? '<div class="mm-sub" data-testid="coverage-note">' + esc(CURRICULUM_NOTE[tid]) + '</div>' : '')
        + '</td></tr>';
    }).join('');
    return '<details class="mm-card mm-details" data-testid="coverage"><summary><h2>פירוט: «' + esc(LU.title) + '» מול התוכנית — ציטוטים ועמודים</h2></summary>'
      + '<p class="mm-sub">הנושאים הרשמיים (תוכנית משרד החינוך במתמטיקה ליסודי) שהיחידה מתרגלת. המזהים, השמות, הציטוטים והעמודים כפי שהם ב־<span class="ltr">src/lib/curriculum.js</span>' + esc(read) + '. תרגול בהדגמה לא אומר שהנושא כולו נלמד.</p>'
      + '<div class="mm-table-wrap"><table class="mm-table mm-table--cov"><thead><tr><th scope="col">ביחידה</th><th scope="col">בתוכנית הרשמית</th></tr></thead><tbody>' + rows + '</tbody></table></div></details>';
  }

  function whyCard() {
    const open = !!state.whyOpen;
    return '<div class="mm-card mm-why" data-testid="why">'
      + '<div class="mm-task__row"><h2>למה זה עובד?</h2>'
      + '<button type="button" class="mm-btn mm-btn--ink mm-btn--small" data-act="why" data-testid="why-open" aria-expanded="' + open + '" aria-controls="why-panel">' + (open ? 'סגירה' : 'מה המחקר אומר ומה לא') + '</button></div>'
      + '<p class="mm-sub">' + R.CLAIMS.length + ' טענות קצרות, כל אחת עם המקור שלה — למורים ולמבוגרים.</p>'
      + '<div id="why-panel" class="mm-why__panel" data-testid="why-panel"' + (open ? '' : ' hidden') + '>'
      + '<ol class="mm-why__list">' + R.CLAIMS.map(function (c) {
        return '<li data-testid="why-claim" data-claim="' + esc(c.id) + '"><h3>' + esc(c.title) + '</h3>'
          + '<p><strong>מה נמצא:</strong> ' + esc(c.shows) + '</p>'
          + '<p><strong>מה זה לא מראה:</strong> ' + esc(c.limits) + '</p>'
          + '<p class="mm-source" data-testid="why-source">מקור: ' + (c.url
            ? '<a class="mm-link" href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer"><span class="ltr">' + esc(c.source) + '</span></a>'
            : '<span class="ltr">' + esc(c.source) + '</span>') + '</p></li>';
      }).join('') + '</ol>'
      + '<p class="mm-honest" data-testid="why-honest">' + esc(R.HONESTY) + '</p>'
      + '<p class="mm-sub">' + esc(R.FROM) + '</p>'
      + '</div></div>';
  }

  const pilotExplorerFilters = { grade: 'all', strand: 'all', progressStatus: 'all', query: '' };

  function pilotExplorerHistory(studentId) {
    const out = [];
    const targetStudents = studentId
      ? [accountById(studentId)].filter(Boolean)
      : students();
    targetStudents.forEach(function (s) {
      UNITS.forEach(function (u) {
        const p = store.progress(s.id, u.id);
        const results = (p && p.results) || {};
        u.questions.forEach(function (q) {
          const r = results[q.id];
          if (!r) return;
          const ok = !!(r.correct || r.firstTry);
          const ids = COV.currOf(u, q) || [];
          ids.forEach(function (tid) {
            out.push({ topicId: tid, correct: ok, id: q.id });
          });
        });
      });
    });
    return out;
  }

  function pilotUnitForTopic(topicId) {
    const m = COV.map();
    const row = (m.rows || []).filter(function (r) { return r.id === topicId; })[0];
    if (!row || !row.units || !row.units.length) return null;
    const u = row.units[0];
    return { unitId: u.id, title: u.title, qid: (u.questions && u.questions[0]) || '' };
  }

  function curriculumExplorerCard(role) {
    if (typeof G.buildCurriculumExplorer !== 'function') return '';
    const studentId = role === 'student' && state.account ? state.account.id : null;
    const hist = pilotExplorerHistory(studentId);
    const data = G.buildCurriculumExplorer({
      history: hist,
      grade: pilotExplorerFilters.grade,
      strand: pilotExplorerFilters.strand,
      progressStatus: pilotExplorerFilters.progressStatus,
      query: pilotExplorerFilters.query
    });
    const s = data.summary;
    const f = data.filteredSummary;
    const gradeOptions = ['all'].concat(data.grades || []).map(function (g) {
      const label = g === 'all' ? 'כל הכיתות' : 'כיתה ' + g + '׳';
      const sel = pilotExplorerFilters.grade === g ? ' selected' : '';
      return '<option value="' + esc(g) + '"' + sel + '>' + esc(label) + '</option>';
    }).join('');
    const strandOptions = '<option value="all"' + (pilotExplorerFilters.strand === 'all' ? ' selected' : '') + '>כל התחומים</option>'
      + (data.strands || []).map(function (st) {
        const sel = pilotExplorerFilters.strand === st.id ? ' selected' : '';
        return '<option value="' + esc(st.id) + '"' + sel + '>' + esc(st.nameHe) + '</option>';
      }).join('');
    const statusOptions = [
      ['all', 'כל הסטטוסים'],
      ['mastered', 'שליטה'],
      ['in_progress', 'בתהליך'],
      ['not_started', 'טרם התחיל']
    ].map(function (pair) {
      const sel = pilotExplorerFilters.progressStatus === pair[0] ? ' selected' : '';
      return '<option value="' + esc(pair[0]) + '"' + sel + '>' + esc(pair[1]) + '</option>';
    }).join('');

    const rowsHtml = data.entries.length
      ? '<ul class="mm-cov-list" data-testid="explorer-topic-list">' + data.entries.map(function (e) {
        const mw = e.musicalWorld || { icon: '🎵', nameHe: 'עולם מוזיקלי' };
        const pilotMatch = pilotUnitForTopic(e.topicId);
        const target = e.target || (typeof G.topicExerciseTarget === 'function' ? G.topicExerciseTarget(e) : null);
        const indexHref = target ? '../' + target.indexHref : '../index.html?topic=' + encodeURIComponent(e.topicId || '');
        const pilotBtn = pilotMatch
          ? (role === 'teacher'
            ? '<a class="mm-ex-link" href="#preview/' + esc(pilotMatch.unitId) + '/' + esc(pilotMatch.qid) + '" data-act="preview" data-unit="' + esc(pilotMatch.unitId) + '" data-q="' + esc(pilotMatch.qid) + '" data-testid="explorer-pilot-link">תצוגה בהדגמה</a> '
            : '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="open-unit" data-unit="' + esc(pilotMatch.unitId) + '" data-testid="explorer-pilot-link">פתיחה בהדגמה</button> ')
          : '';
        const chipCls = e.progressStatus === 'mastered' ? 'mm-chip--mint' : (e.progressStatus === 'in_progress' ? 'mm-chip--curr' : '');
        return '<li class="mm-cov-row" data-testid="explorer-topic-row" data-topic-id="' + esc(e.topicId || '') + '" data-grade="' + esc(e.grade) + '" data-strand="' + esc(e.strand) + '">'
          + '<div class="mm-cov-row__head">'
          + '<span class="mm-chip">כיתה ' + esc(e.grade) + '׳ · ' + esc(e.strandHe) + '</span> '
          + '<strong>' + esc(e.label) + '</strong> '
          + '<span class="mm-chip ' + chipCls + '" data-testid="explorer-mastery-pct">' + esc(e.progressStatusHe) + ' · ' + e.masteryPct + '%</span>'
          + '</div>'
          + '<div class="mm-sub">' + esc(mw.icon || '🎵') + ' ' + esc(mw.nameHe || '') + '</div>'
          + '<div class="mm-row-actions">' + pilotBtn
          + '<a class="mm-ex-link" href="' + esc(indexHref) + '" data-testid="explorer-exercise-link">מעבר לתרגיל (' + esc(e.topicId || '') + ')</a>'
          + '</div></li>';
      }).join('') + '</ul>'
      : '<p class="mm-sub" data-testid="explorer-empty">לא נמצאו נושאים התואמים לסינון.</p>';

    return '<div class="mm-card" data-testid="curriculum-explorer">'
      + '<h2>מפת שליטה אינטראקטיבית: נושאי א׳–ו׳ והעולמות המוזיקליים</h2>'
      + '<p class="mm-sub" data-testid="curriculum-explorer-summary" data-total="' + s.total + '" data-filtered="' + f.total + '" data-mastery="' + s.overallMasteryPct + '">'
      + 'מוצגים <strong>' + f.total + ' מתוך ' + s.total + '</strong> נושאים · שליטה: ' + s.mastered + ' · בתהליך: ' + s.inProgress + ' · ממוצע שליטה: ' + s.overallMasteryPct + '%</p>'
      + '<div class="mm-row-actions" style="flex-wrap:wrap;gap:8px;margin-bottom:10px">'
      + '<label class="mm-field">כיתה<select id="mm-exp-grade" data-testid="explorer-filter-grade">' + gradeOptions + '</select></label>'
      + '<label class="mm-field">תחום<select id="mm-exp-strand" data-testid="explorer-filter-strand">' + strandOptions + '</select></label>'
      + '<label class="mm-field">סטטוס<select id="mm-exp-status" data-testid="explorer-filter-status">' + statusOptions + '</select></label>'
      + '<button type="button" class="mm-btn mm-btn--small" data-act="filter-explorer" data-testid="explorer-filter-apply">סינון</button>'
      + '<button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="reset-explorer-filter" data-testid="explorer-filter-reset">איפוס</button>'
      + '</div>'
      + rowsHtml
      + '</div>';
  }

  function viewTeacher() {
    const acc = state.account;
    return '<section class="mm-view" data-testid="view-teacher">'
      + topbar('שלום, ' + acc.displayName, 'לוח המורה · הדגמה')
      + whyCard()
      + classModeCard()
      + '<div class="mm-grid">'
      + '<form class="mm-card" data-testid="assign-form" novalidate><h2>הקצאת משימה</h2>'
      + '<label class="mm-field">תלמיד/ה<select name="student" data-testid="assign-student">'
      + students().map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.displayName) + '</option>'; }).join('')
      + '</select></label>'
      + '<label class="mm-field">יחידה<select name="unit" data-testid="assign-unit">' + UNITS.map(function (u) { return '<option value="' + esc(u.id) + '">' + esc(u.title + ' (' + u.grades + ')') + '</option>'; }).join('') + '</select></label>'
      + '<label class="mm-field">הערה לתלמיד/ה (לא חובה)<textarea name="note" maxlength="140" data-testid="assign-note"></textarea></label>'
      + '<button type="submit" class="mm-btn" data-testid="assign-submit">הקצאה</button>'
      + '<div class="mm-status" aria-live="polite" data-testid="assign-status">' + esc(state.flash) + '</div>'
      + '</form>'
      + '<div class="mm-card"><h2>משימות שהוקצו</h2>' + teacherAssignments() + '</div>'
      + '</div>'
      + curriculumExplorerCard('teacher')
      + coverageMapCard()
      + unitsCard()
      + coverageCard()
      + '<section class="mm-view" aria-labelledby="report-title" data-testid="report"><h2 id="report-title" style="margin:6px 0 0">דוח לפי נושא ופערים</h2>'
      + '<p class="mm-sub">פער = פחות מ־' + Math.round(U.GAP_THRESHOLD * 100) + '% מהתרגילים בנושא נפתרו בניסיון הראשון. «לפני/אחרי» = בדיקה קצרה בלי מוזיקה, לפני היחידה ואחריה (2–3 שאלות: סימן, לא ציון). הנתונים מהמכשיר הזה בלבד.</p>'
      + classGainCard() + comparisonDashboardCard() + aggregatedReportCard() + teacherReport() + '</section>'
      + '<div class="mm-card"><h3>נתוני ההדגמה</h3><p class="mm-sub">מוחק את המשימות, ההתקדמות והכניסה מהדפדפן הזה בלבד.</p>'
      + '<div class="mm-row-actions"><button type="button" class="mm-btn mm-btn--white mm-btn--small" data-act="reset" data-testid="reset">'
      + (state.confirmReset ? 'לחצו שוב לאישור המחיקה' : 'איפוס נתוני ההדגמה') + '</button></div></div>'
      + '</section>';
  }

  // ---------------------------------------------------------------- render + events
  const VIEW_RENDERERS = {
    login: viewLogin,
    who: viewWho,
    'student-home': viewStudentHome,
    lesson: viewLesson,
    exercise: viewExercise,
    'session-end': viewSessionEnd,
    summary: viewSummary,
    'check-pre': function () { return viewCheck('pre'); },
    'check-post': function () { return viewCheck('post'); },
    'check-later': function () { return viewCheck('later'); }
  };

  function renderViewContent(v) {
    const fn = VIEW_RENDERERS[v];
    return fn ? fn() : viewTeacher();
  }

  function render() {
    const wide = state.view === 'teacher';
    root.className = 'mm-shell' + (wide ? ' mm-shell--wide' : '');
    const v = state.view;
    while (root.firstChild) root.removeChild(root.firstChild);
    root.insertAdjacentHTML('afterbegin', renderViewContent(v));
    root.setAttribute('data-view', v);
    placeBeats();
    if (v === 'exercise') probeNarration(currentQuestion());
  }

  function applyResumePosition(p, unitId) {
    const resume = loadResumePosition(unitId);
    if (!resume || p.completedAt) return;
    if (resume.questionIndex > p.index) {
      p.index = Math.min(resume.questionIndex, UNIT.questions.length - 1);
      saveP(p);
    }
    if (resume.stage === 'why') {
      state.whyOpen = true;
    }
  }

  function initialUnitView(p) {
    if (hasChecks() && !p.pre) return 'check-pre';
    if (p.completedAt) {
      if (hasChecks() && !p.post) return 'check-post';
      if (typeof K.laterDue === 'function' && K.laterDue(p)) return 'check-later';
      return 'summary';
    }
    if (!p.lessonDone) return 'lesson';
    return 'exercise';
  }

  // MM-610: opening a unit runs pre-check → lesson → exercises → post-check → summary.
  function openUnit(id) {
    UNIT = unitById(id) || UNITS[0];
    state.preview = null;
    if (typeof store.setLastUnit === 'function') store.setLastUnit(UNIT.id);
    const p = currentProgress();
    applyResumePosition(p, UNIT.id);
    state.lessonStatus = '';
    const v = initialUnitView(p);
    if (v === 'exercise') enterExercise();
    else go(v);
  }

  // Teacher preview of one exercise (from the coverage map): nothing is saved.
  function openPreview(unitId, qid) {
    const u = unitById(unitId);
    if (!u) return;
    UNIT = u;
    const i = Math.max(0, u.questions.findIndex(function (q) { return q.id === qid; }));
    state.preview = { p: { lessonDone: true, index: i, results: {}, completedAt: null, startedAt: null } };
    enterExercise();
  }

  function exitPreview() {
    stopSound();
    state.preview = null;
    UNIT = UNITS[0];
    go('teacher');
  }

  function saveResult(qid, row, advance) {
    const p = currentProgress();
    p.results[qid] = row;
    if (advance) p.index = Math.max(p.index, UNIT.questions.findIndex(function (q) { return q.id === qid; }) + 1);
    if (!p.startedAt) p.startedAt = Date.now();
    saveP(p);
  }

  function handleChoiceKey(cq, k) {
    const idx = Number(k) - 1;
    if (cq.kind === 'choice' && cq.choices[idx]) {
      onChoose(cq.choices[idx].id);
      return true;
    }
    if (cq.kind === 'rhythm' && M.CHOICES[idx]) {
      onChoose(M.CHOICES[idx].id);
      return true;
    }
    return false;
  }

  function updateTypedValue(current, k, maxLen) {
    if (k === 'del') return current.slice(0, -1);
    if (k === 'clr') return '';
    if (current.length < maxLen) return (current === '0' ? '' : current) + k;
    return current;
  }

  function onKey(k) {
    if (state.qState === 'right' || state.qState === 'revealed') return;
    const cq = currentQuestion();
    if (handleChoiceKey(cq, k)) return;
    const maxLen = cq.kind === 'num' ? 5 : 2;
    const base = state.qState === 'wrong' ? '' : state.typed;
    state.typed = updateTypedValue(base, k, maxLen);
    if (state.qState === 'wrong') state.qState = 'retry';
    render();
  }

  function playTapSound(cq, n) {
    const first = (n - 1) % (cq.tap.per || 4) === 0;
    const notes = [{ note: '', hz: first ? 392 : 523.25, at: 0, dur: 0.18, voice: cq.tap.voice || 'woodBar', role: 'tap', chip: null, gain: first ? 0.26 : 0.2 }];
    if (first) {
      notes.push({ note: '', hz: 110, at: 0, dur: 0.12, voice: 'frameDrum', role: 'drum', chip: null, gain: 0.2 });
    }
    M.play(cq.id + ':tap', notes);
  }

  function isTapQuestion(cq) {
    if (!cq) return false;
    if (cq.kind !== 'num') return false;
    return !!cq.tap;
  }

  // One tap = one beat of the answer. The first beat of each bar is lower and
  // gets a drum, so the child hears the grouping while playing it.
  const TAP_MAX = 40;
  function onTap(d) {
    if (state.qState === 'right' || state.qState === 'revealed') return;
    const cq = currentQuestion();
    if (!isTapQuestion(cq)) return;
    let n = state.qState === 'wrong' ? 0 : (Number(state.typed) || 0);
    n = Math.max(0, Math.min(TAP_MAX, n + d));
    state.typed = n ? String(n) : '';
    if (state.qState === 'wrong') state.qState = 'retry';
    if (d > 0 && n > 0) playTapSound(cq, n);
    render();
    const b = root.querySelector('[data-act="tap"]');
    if (b) b.focus();
  }

  function onChoose(id) {
    if (state.qState === 'right' || state.qState === 'revealed') return;
    state.choice = id;
    if (state.qState === 'wrong') state.qState = 'retry';
    render();
    const b = root.querySelector('[data-choice="' + id + '"]');
    if (b) b.focus();
  }

  function evaluateCheckResult(q, tries, isCorrect) {
    const now = Date.now();
    if (isCorrect) {
      return {
        status: 'right',
        advance: true,
        result: { tries: tries, correct: true, firstTry: tries === 1, revealed: false, at: now }
      };
    }
    if (tries >= U.MAX_TRIES) {
      return {
        status: 'revealed',
        advance: true,
        result: { tries: tries, correct: false, firstTry: false, revealed: true, at: now }
      };
    }
    return {
      status: 'wrong',
      advance: false,
      result: { tries: tries, correct: false, firstTry: false, revealed: false }
    };
  }

  function currentGivenAnswer(q) {
    if (q.kind === 'rhythm' || q.kind === 'choice') return state.choice;
    return state.typed;
  }

  function stageForCheck(qState) {
    if (qState === 'right') return 'right';
    if (qState === 'revealed') return 'reveal';
    return 'hint';
  }

  function onCheck() {
    const p = currentProgress();
    const q = UNIT.questions[Math.min(p.index, UNIT.questions.length - 1)];
    const given = currentGivenAnswer(q);
    if (given == null || given === '') return;
    const prev = p.results[q.id] || { tries: 0 };
    const tries = (prev.tries || 0) + 1;
    state.lastChoice = q.kind === 'rhythm' ? given : null;
    const evalRes = evaluateCheckResult(q, tries, U.isCorrect(q, given));
    saveResult(q.id, evalRes.result, evalRes.advance);
    state.qState = evalRes.status;
    if (evalRes.advance) {
      state.shownIndex = UNIT.questions.indexOf(q);
    }
    // Render first (the notes on screen), then play: each note lights up as it sounds.
    render();
    if (beatsOn(q)) answerWithBeats(q);
    else playStage(q, stageForCheck(state.qState), state.lastChoice);
    render();
    // Right/revealed: focus "next". Wrong: focus stays on the page so the child can try again.
    const fb = root.querySelector('[data-testid="next"]');
    if (fb && state.qState !== 'wrong') fb.focus();
  }

  function enterExercise() {
    go('exercise');
    const q = currentQuestion();
    if (q && !beatsOn(q)) playStage(q, 'question');
  }

  function onNext() {
    stopSound();
    const p = currentProgress();
    if (state.preview && p.index >= UNIT.questions.length) { exitPreview(); return; }
    if (p.index >= UNIT.questions.length) {
      if (!p.completedAt) { p.completedAt = Date.now(); saveP(p); }
      go(hasChecks() && !p.post ? 'check-post' : 'session-end');
      return;
    }
    enterExercise();
  }

  function handleActionSignOut() { signOutClean(); store.signOut(); state.account = null; state.flash = ''; state.whyOpen = false; go('login'); }
  function handleActionOpenUnit(btn) { openUnit(btn.getAttribute('data-unit') || UNITS[0].id); }
  function handleActionSkipUnit(btn) {
    const tid = btn.getAttribute('data-unit');
    const X = G.MMPilotUnitsExtra;
    if (tid && X && X.canSkipTo(UNIT.id, tid, UNITS, progressByUnit())) {
      saveResumePosition();
      openUnit(tid);
    }
  }
  function handleActionPreview(e, btn) {
    e.preventDefault();
    openPreview(btn.getAttribute('data-unit'), btn.getAttribute('data-q'));
  }
  function handleActionNarrate() {
    try {
      const a = new G.Audio(narrationUrl(currentQuestion()));
      a.play().catch(function () {});
    } catch (err) {}
  }
  function handleActionText(full) {
    stopSound();
    fullText = full;
    KID.saveFull(safeStorage(), full);
    render();
    G.scrollTo(0, 0);
  }
  function handleActionLessonPlay() {
    if (!UNIT.legacy) {
      state.audio = M.play('lesson:' + UNIT.id, S.plan(UNIT.lesson.demo, 'question').notes, highlight);
      state.lessonStatus = (state.audio === 'played' ? '🔊 ' : '🔈 (בלי צליל במכשיר הזה) ') + UNIT.lesson.caption;
    } else {
      const d = UNIT.lesson.demo;
      const demo = { id: 'lesson', music: 'join', a: d.a, op: '+', b: d.b };
      state.audio = M.play('lesson', M.plan(demo, 'right'), highlight);
      state.lessonStatus = (state.audio === 'played' ? '🔊 ' : '🔈 (בלי צליל במכשיר הזה) ') + 'שומעים 3 צלילים בפסנתר ועוד 2 בקסילופון = 5 צלילים, והמנגינה חוזרת הביתה.';
    }
    const st = root.querySelector('[data-testid="lesson-status"]');
    if (st) {
      st.textContent = state.lessonStatus;
      st.setAttribute('data-audio', state.audio);
    }
  }
  function handleActionLessonDone() {
    stopSound();
    const p = currentProgress();
    p.lessonDone = true;
    if (!p.startedAt) p.startedAt = Date.now();
    saveP(p);
    enterExercise();
  }
  function handleActionReplay() {
    const q = currentQuestion();
    const stage = state.qState === 'right' ? 'right' : state.qState === 'revealed' ? 'reveal' : 'question';
    playStage(q, stage);
  }
  function handleActionSound() {
    M.setMuted(!M.isMuted());
    render();
    const t = root.querySelector('[data-testid="sound-toggle"]');
    if (t) t.focus();
  }
  function handleActionWhy() {
    state.whyOpen = !state.whyOpen;
    render();
    const t = root.querySelector('[data-testid="why-open"]');
    if (t) t.focus();
  }
  function handleActionChild(btn) {
    const base = state.account && accountById(state.account.baseId || state.account.id);
    const n = Number(btn.getAttribute('data-child'));
    if (!base || base.role !== 'student' || !(n >= 1 && n <= classSize())) return;
    state.account = childOf(base, n);
    store.signIn(state.account.id);
    UNIT = UNITS[0];
    go('student-home');
  }
  function handleActionSessionAgain() {
    const p2 = currentProgress();
    p2.completedAt = null;
    p2.index = 0;
    p2.results = {};
    saveP(p2);
    enterExercise();
  }
  function handleActionReset() {
    if (!state.confirmReset) {
      state.confirmReset = true;
      render();
      return;
    }
    state.confirmReset = false;
    store.resetAll();
    state.account = null;
    state.flash = '';
    go('login');
  }

  function handleActionPrintAggregatedReport() {
    if (typeof G.print === 'function') {
      try { G.print(); } catch (e) {}
    }
  }

  function handleActionExportCleanReport() {
    const rawRows = checkRows();
    const S = (typeof G !== 'undefined' && G.MMPilotScore) || (typeof MMPilotScore !== 'undefined' ? MMPilotScore : null);
    if (!S || typeof S.exportCleanReportCsv !== 'function') return;
    const csv = S.exportCleanReportCsv(rawRows, aggregatedReportFilters);
    try {
      const blob = new G.Blob([csv], { type: 'text/csv;charset=utf-8' });
      const a = G.document.createElement('a');
      a.href = G.URL.createObjectURL(blob);
      a.download = 'melodymath-aggregated-pilot-report-' + new Date().toISOString().slice(0, 10) + '.csv';
      a.setAttribute('data-testid', 'export-clean-link');
      G.document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { G.URL.revokeObjectURL(a.href); }, 1000);
    } catch (e) {}
  }

  function handleActionFilterReport() {
    const gradeEl = root.querySelector('#mm-rep-grade') || root.querySelector('[data-testid="report-filter-grade"]');
    const fromEl = root.querySelector('#mm-rep-date-from') || root.querySelector('[data-testid="report-filter-date-from"]');
    const toEl = root.querySelector('#mm-rep-date-to') || root.querySelector('[data-testid="report-filter-date-to"]');
    if (gradeEl) aggregatedReportFilters.grade = gradeEl.value;
    if (fromEl) aggregatedReportFilters.dateFrom = fromEl.value;
    if (toEl) aggregatedReportFilters.dateTo = toEl.value;
    render();
  }

  function handleActionResetReportFilter() {
    aggregatedReportFilters.grade = '';
    aggregatedReportFilters.dateFrom = '';
    aggregatedReportFilters.dateTo = '';
    render();
  }

  function handleActionFilterExplorer() {
    const gradeEl = root.querySelector('#mm-exp-grade') || root.querySelector('[data-testid="explorer-filter-grade"]');
    const strandEl = root.querySelector('#mm-exp-strand') || root.querySelector('[data-testid="explorer-filter-strand"]');
    const statusEl = root.querySelector('#mm-exp-status') || root.querySelector('[data-testid="explorer-filter-status"]');
    if (gradeEl) pilotExplorerFilters.grade = gradeEl.value || 'all';
    if (strandEl) pilotExplorerFilters.strand = strandEl.value || 'all';
    if (statusEl) pilotExplorerFilters.progressStatus = statusEl.value || 'all';
    render();
  }

  function handleActionResetExplorerFilter() {
    pilotExplorerFilters.grade = 'all';
    pilotExplorerFilters.strand = 'all';
    pilotExplorerFilters.progressStatus = 'all';
    pilotExplorerFilters.query = '';
    render();
  }

  function rootClickHandler(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    const act = btn.getAttribute('data-act');
    if (act === 'signout') return handleActionSignOut();
    if (act === 'open-unit') return handleActionOpenUnit(btn);
    if (act === 'skip-unit') return handleActionSkipUnit(btn);
    if (act === 'preview') return handleActionPreview(e, btn);
    if (act === 'preview-exit') return exitPreview();
    if (act === 'narrate') return handleActionNarrate();
    if (act === 'full-text') return handleActionText(true);
    if (act === 'short-text') return handleActionText(false);
    if (act === 'say') return KID.speak(btn.getAttribute('data-say'));
    if (act === 'lesson-play') return handleActionLessonPlay();
    if (act === 'lesson-done') return handleActionLessonDone();
    if (act === 'replay') return handleActionReplay();
    if (act === 'sound') return handleActionSound();
    if (act === 'why') return handleActionWhy();
    if (act === 'key') return onKey(btn.getAttribute('data-key'));
    if (act === 'child') return handleActionChild(btn);
    if (act === 'tap') return onTap(1);
    if (act === 'untap') return onTap(-1);
    if (act === 'choose') return onChoose(btn.getAttribute('data-choice'));
    if (act === 'check') return onCheck();
    if (act === 'next') return onNext();
    if (act === 'home') return (state.account && state.account.role === 'teacher') ? exitPreview() : go('student-home');
    if (act === 'session-done') return go('student-home');
    if (act === 'session-again') return handleActionSessionAgain();
    if (act === 'export-checks') return exportChecks();
    if (act === 'reset') return handleActionReset();
    if (act === 'print-aggregated-report') return handleActionPrintAggregatedReport();
    if (act === 'export-clean-report') return handleActionExportCleanReport();
    if (act === 'filter-report') return handleActionFilterReport();
    if (act === 'reset-report-filter') return handleActionResetReportFilter();
    if (act === 'filter-explorer') return handleActionFilterExplorer();
    if (act === 'reset-explorer-filter') return handleActionResetExplorerFilter();
  }
  root.addEventListener('click', rootClickHandler);

  root.addEventListener('submit', function (e) {
    e.preventDefault();
    const form = e.target;
    if (form.getAttribute('data-testid') === 'login-form') {
      const user = String(form.username.value || '').trim().toLowerCase();
      const pass = String(form.password.value || '');
      const acc = SEED.accounts.filter(function (a) { return a.username === user && a.password === pass; })[0];
      if (!acc) { state.flash = 'שם המשתמש או הסיסמה לא נכונים. נסו שוב.'; render(); return; }
      store.signIn(acc.id);
      state.account = acc; state.flash = '';
      go(signedInView(acc));
      return;
    }
    if (form.getAttribute('data-testid') === 'check-form') {
      const phase = form.getAttribute('data-phase');
      const answers = {};
      K.checkFor(UNIT.id, phase, { extended: true }).forEach(function (it) { answers[it.id] = form[it.id] ? form[it.id].value : ''; });
      const p = currentProgress();
      p[phase] = K.score(UNIT.id, phase, answers, { extended: true });
      if (!p.startedAt) p.startedAt = Date.now();
      saveP(p);
      if (phase === 'post' || phase === 'later') { go('summary'); return; }
      if (!p.lessonDone) go('lesson'); else enterExercise();
      return;
    }
    if (form.getAttribute('data-testid') === 'class-form') {
      store.setClassSize(form.size.value);
      render();
      return;
    }
    if (form.getAttribute('data-testid') === 'assign-form') {
      const sid = form.student.value;
      const s = accountById(sid);
      if (!s) return;
      store.assign({ unitId: form.unit.value, studentId: sid, by: state.account.id, note: form.note.value });
      state.flash = 'המשימה הוקצתה ל' + s.displayName + '. היא תופיע אצלו/ה בכניסה הבאה במכשיר הזה.';
      render();
    }
  });

  // Physical keyboard on the exercise screen: digits, Backspace (on the
  // fraction exercise 1/2/3 pick a rhythm); Enter on a focused button clicks it.
  document.addEventListener('keydown', function (e) {
    if (state.view !== 'exercise' || e.target.closest && e.target.closest('input, textarea, select')) return;
    if (/^[0-9]$/.test(e.key)) { onKey(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { onKey('del'); e.preventDefault(); }
  });

  // ---------------------------------------------------------------- boot
  // MM-610: an optional unit illustration that is not there yet hides itself.
  root.addEventListener('error', function (e) {
    const t = e.target;
    if (t && t.classList && t.classList.contains('mm-unit-art')) t.hidden = true;
  }, true);
  const sess = store.session();
  const acc = sess && accountById(sess.accountId);
  if (acc) { state.account = acc; state.view = signedInView(acc); }
  render();
  document.documentElement.setAttribute('data-ready', '1');

  // Offline after the first visit: register the site's own service worker
  // (../sw.js, scope = site root, the same one every main page registers).
  // It precaches the pilot files, so a teacher who opened the demo once can
  // open it again without wifi. Needs https or localhost; a file:// page or a
  // browser without service workers just keeps working online.
  try {
    if (G.navigator && G.navigator.serviceWorker && G.isSecureContext) {
      const scopeUrl = new URL('../', location.href);
      G.navigator.serviceWorker.register('../sw.js', {
        scope: scopeUrl.href,
        updateViaCache: 'none'
      }).catch(function () {});
    }
  } catch (e) { /* no offline copy; the demo itself is unaffected */ }

  if (typeof globalThis !== 'undefined') {
    globalThis.MMPilotApp = Object.assign(globalThis.MMPilotApp || {}, {
      comparisonDashboardCard: comparisonDashboardCard,
      aggregatedReportCard: aggregatedReportCard,
      exportCleanReport: handleActionExportCleanReport,
      printAggregatedReport: handleActionPrintAggregatedReport,
      checkRows: checkRows,
      isControlRow: isControlRow,
      aggregatedReportFilters: aggregatedReportFilters,
      curriculumExplorerCard: curriculumExplorerCard,
      pilotExplorerFilters: pilotExplorerFilters,
      pilotExplorerHistory: pilotExplorerHistory
    });
  }
})();
