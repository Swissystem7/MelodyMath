// MelodyMath — PlayLoopScreen: "מסע הנקודות", learning through play.
//
// The grade practice items (banks.js itemsForGrade) wrapped in a game loop:
// stages of 5 questions, points, a streak bonus, stars and named levels.
// Answers are judged by adaptive.js isCorrect, the same rule as the rest of
// the practice. One hint per question (half the points); a second wrong
// answer shows the answer and moves on, so a child never gets stuck.
// Progress stays on this device (MM_PLAY_LOOP, one localStorage key).
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_PLAY_LOOP_SCREEN = api;
  if (typeof document !== 'undefined' && document.getElementById('plCard')) api.mount(document.getElementById('plCard'));
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const PL = root.MM_PLAY_LOOP || require('../lib/playLoop.js');
  const GRADES = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function math(s) { return typeof root.mathHtml === 'function' ? root.mathHtml(String(s)) : esc(s); }
  function judge(given, expected) {
    const f = typeof root.isCorrect === 'function' ? root.isCorrect : require('../lib/adaptive.js').isCorrect;
    return f(given, expected);
  }
  function itemsFor(grade) {
    const f = typeof root.practiceForGrade === 'function' ? root.practiceForGrade : require('../lib/banks.js').practiceForGrade;
    return f(grade).filter(PL.playable);
  }

  function createState(grade, progress) {
    return { grade: GRADES.indexOf(grade) >= 0 ? grade : 'א', progress: PL.sanitize(progress), stage: null, message: '', tone: '' };
  }

  function nextQuestion(stage, rand) {
    const item = PL.pickItem(stage.pool, stage.difficulty, rand, stage.used);
    return Object.assign({}, stage, { current: item, used: item ? stage.used.concat(item.id) : stage.used, tries: 0, hinted: false, showHint: false });
  }

  function startStage(state, rand) {
    const stage = { pool: itemsFor(state.grade), difficulty: 1, history: [], used: [], number: 1, correct: 0, done: false };
    return Object.assign({}, state, { stage: nextQuestion(stage, rand), message: '', tone: '' });
  }

  function useHint(state) {
    const st = state.stage;
    if (!st || st.done || !st.current || st.showHint) return state;
    return Object.assign({}, state, { stage: Object.assign({}, st, { hinted: true, showHint: true }) });
  }

  // One answer. Right: points and the next question. Wrong once: try again.
  // Wrong twice: the answer is shown and the stage moves on with 0 points.
  function answer(state, typed, rand) {
    const st = state.stage;
    if (!st || st.done || !st.current) return state;
    if (String(typed == null ? '' : typed).trim() === '') return Object.assign({}, state, { message: 'כתבו תשובה ואז בדקו.', tone: 'soft' });
    const ok = judge(typed, st.current.answer);
    if (!ok && st.tries === 0) {
      return Object.assign({}, state, { stage: Object.assign({}, st, { tries: 1 }), message: 'כמעט! נסו שוב' + (st.current.hint ? ' — אפשר גם לבקש רמז.' : '.'), tone: 'soft' });
    }
    const res = PL.award(state.progress, { correct: ok, hinted: st.hinted, itemLevel: st.current.level });
    const history = st.history.concat({ correct: ok });
    const correct = st.correct + (ok ? 1 : 0);
    let message = ok ? 'נכון! +' + res.gained + ' נקודות' + (res.progress.streak > 1 ? ' · רצף ' + res.progress.streak + ' 🔥' : '') : 'התשובה היא ' + st.current.answer + '. ממשיכים!';
    if (res.levelUp) message += ' · עליתם לרמה "' + res.level.he + '"! 🎉';
    let progress = res.progress;
    let next = Object.assign({}, st, { history: history, correct: correct, difficulty: PL.nextDifficulty(st.difficulty, history) });
    if (st.number >= PL.STAGE_SIZE) {
      const fin = PL.finishStage(progress, correct);
      progress = fin.progress;
      next = Object.assign(next, { done: true, stars: fin.stars, current: null });
      message += ' · סיימתם שלב: ' + correct + ' מתוך ' + PL.STAGE_SIZE + ' ' + (fin.stars ? '⭐'.repeat(fin.stars) : '— נסו שלב נוסף');
    } else {
      next = nextQuestion(Object.assign(next, { number: st.number + 1 }), rand);
    }
    return Object.assign({}, state, { progress: progress, stage: next, message: message, tone: ok ? 'good' : 'soft' });
  }

  function renderHtml(state) {
    const p = state.progress, lv = PL.levelOf(p.points), st = state.stage;
    const pct = Math.round(lv.share * 100);
    const playing = st && !st.done && st.current;
    const grades = GRADES.map(function (g) {
      return '<button type="button" class="jam-pad pl-grade" data-act="grade" data-grade="' + g + '" aria-pressed="' + (g === state.grade) + '"' + (playing ? ' disabled' : '') + '>' + g + '׳</button>';
    }).join('');
    let body = '';
    if (playing) {
      const it = st.current;
      body = '<p class="pl-count">שאלה <bdi dir="ltr">' + st.number + '/' + PL.STAGE_SIZE + '</bdi>' + (it.he ? ' · ' + esc(it.he) : '') + '</p>' +
        '<p class="jam-prompt" id="plPrompt">' + math(it.prompt) + '</p>' +
        '<form class="pl-form" data-pl-form><label for="plAnswer">התשובה שלכם</label>' +
        '<input id="plAnswer" name="answer" inputmode="decimal" autocomplete="off" aria-describedby="plPrompt">' +
        '<div class="jam-row"><button type="submit">בדיקה ✓</button>' +
        (it.hint ? '<button type="button" class="secondary" data-act="hint"' + (st.showHint ? ' disabled' : '') + '>💡 רמז (חצי נקודות)</button>' : '') + '</div></form>' +
        (st.showHint && it.hint ? '<p class="pl-hint">' + math(it.hint) + '</p>' : '');
    } else if (st && st.done) {
      body = '<p class="pl-done">' + (st.stars ? '⭐'.repeat(st.stars) : '') + ' ' + st.correct + ' מתוך ' + PL.STAGE_SIZE + ' נכונות</p>';
    } else if (st && !st.current) {
      body = '<p class="pl-done">אין עדיין שאלות לכיתה הזאת.</p>';
    }
    return '<div class="jam-head"><span class="tag">לומדים דרך משחק · כיתות א׳–ו׳</span></div>' +
      '<h3>🏆 מסע הנקודות</h3>' +
      '<p>שלבים קצרים של 5 שאלות מהתרגול של הכיתה. כל תשובה נכונה מביאה נקודות, רצף מביא בונוס, ועולים ברמות. טעות לא מורידה נקודות.</p>' +
      '<div class="pl-stats" aria-label="ההתקדמות שלכם">' +
      '<span>נקודות: <b><bdi dir="ltr">' + p.points + '</bdi></b></span>' +
      '<span>רמה: <b>' + esc(lv.he) + '</b></span>' +
      '<span>רצף: <bdi dir="ltr">' + p.streak + '</bdi> 🔥</span>' +
      '<span>כוכבים: <bdi dir="ltr">' + p.stars + '</bdi> ⭐</span></div>' +
      '<div class="pl-bar" role="progressbar" aria-label="' + (lv.next == null ? 'הגעתם לרמה העליונה' : 'עוד ' + lv.toNext + ' נקודות לרמה הבאה') + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
      '<div class="jam-row" role="group" aria-label="בחירת כיתה">' + grades + '</div>' +
      (playing ? '' : '<div class="jam-row"><button type="button" data-act="start">' + (st ? '▶ שלב חדש' : '▶ מתחילים שלב') + '</button></div>') +
      body +
      '<p class="jam-msg ' + esc(state.tone) + '" role="status" aria-live="polite">' + esc(state.message) + '</p>';
  }

  function mount(el) {
    let grade = 'א';
    try { const g = root.localStorage && root.localStorage.getItem('mm-grade'); if (GRADES.indexOf(g) >= 0) grade = g; } catch (e) { /* private mode */ }
    let state = createState(grade, PL.load());
    function draw(focusSel) {
      el.innerHTML = renderHtml(state);
      const f = focusSel && el.querySelector(focusSel);
      if (f && f.focus) f.focus();
    }
    function commit(prev) { if (state.progress !== prev) PL.save(state.progress); }
    el.addEventListener('submit', function (ev) {
      if (!ev.target.hasAttribute || !ev.target.hasAttribute('data-pl-form')) return;
      ev.preventDefault();
      const input = el.querySelector('#plAnswer');
      const prev = state.progress;
      state = answer(state, input ? input.value : '');
      commit(prev);
      draw(state.stage && !state.stage.done ? '#plAnswer' : '[data-act="start"]');
    });
    el.addEventListener('click', function (ev) {
      const b = ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!b || b.disabled) return;
      const act = b.getAttribute('data-act');
      if (act === 'grade') { state = Object.assign({}, state, { grade: b.getAttribute('data-grade'), stage: null, message: '', tone: '' }); draw('[data-grade="' + state.grade + '"]'); }
      else if (act === 'start') { state = startStage(state); draw('#plAnswer'); }
      else if (act === 'hint') { state = useHint(state); draw('#plAnswer'); }
    });
    draw();
    return { get state() { return state; } };
  }

  return { GRADES: GRADES, createState: createState, startStage: startStage, useHint: useHint, answer: answer, renderHtml: renderHtml, itemsFor: itemsFor, mount: mount };
});
