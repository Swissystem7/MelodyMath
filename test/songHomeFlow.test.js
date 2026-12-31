// The song home, clicked through from end to end on a small document made for
// this test (no browser, no dependency): a round, the song, the options screen,
// the settings, and the way to the practice page and back.
// The same flow in a real browser is e2e/songHome.spec.js.
const test = require('node:test');
const assert = require('node:assert/strict');

// ---------- a document just big enough for this screen ----------
const VOID = new Set(['link', 'br', 'img', 'input']);
const plain = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.attrs = {}; this.childNodes = []; this.style = {}; this.on = {}; this.parent = null; this.scrolled = 0; }
  get children() { return this.childNodes.filter((n) => n instanceof El); }
  get firstChild() { return this.childNodes[0] || null; }
  get id() { return this.attrs.id || ''; }
  set id(v) { this.attrs.id = v; }
  get className() { return this.attrs.class || ''; }
  set className(v) { this.attrs.class = v; }
  get hidden() { return 'hidden' in this.attrs; }
  set hidden(v) { if (v) this.attrs.hidden = ''; else delete this.attrs.hidden; }
  get disabled() { return !!this._off; }
  set disabled(v) { this._off = v; }
  get value() { return this._value || ''; }
  set value(v) { this._value = String(v); }
  get dataset() { return Object.fromEntries(Object.entries(this.attrs).filter(([k]) => k.startsWith('data-')).map(([k, v]) => [k.slice(5), v])); }
  get classList() {
    const now = () => this.className.split(/\s+/).filter(Boolean);
    const put = (list) => { this.className = list.join(' '); };
    return {
      contains: (c) => now().includes(c),
      add: (...c) => put([...new Set([...now(), ...c])]),
      remove: (...c) => put(now().filter((x) => !c.includes(x))),
      toggle(c, on) { if (on === undefined ? !now().includes(c) : on) this.add(c); else this.remove(c); },
    };
  }
  getAttribute(k) { return this.attrs[k] ?? null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  get textContent() { return this.childNodes.map((n) => (n instanceof El ? n.textContent : n)).join(''); }
  set textContent(v) { this.childNodes = [String(v)]; }
  set innerHTML(html) {
    this.childNodes = [];
    const stack = [this];
    for (const m of html.matchAll(/<\/([\w-]+)>|<([\w-]+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g)) {
      const top = stack[stack.length - 1];
      if (m[1]) { assert.equal(stack.pop().tagName, m[1].toUpperCase(), 'tags close in order'); continue; }
      if (m[5]) { top.childNodes.push(plain(m[5])); continue; }
      const el = new El(m[2]);
      el.parent = top;
      for (const a of m[3].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) el.attrs[a[1]] = plain(a[2] || '');
      top.childNodes.push(el);
      if (!m[4] && !VOID.has(m[2])) stack.push(el);
    }
    assert.equal(stack.length, 1, 'every tag is closed');
  }
  get nextSibling() { const all = this.parent.childNodes; return all[all.indexOf(this) + 1] || null; }
  insertBefore(el, ref) { this.childNodes = this.childNodes.filter((n) => n !== el); el.parent = this; this.childNodes.splice(Math.max(0, this.childNodes.indexOf(ref)), 0, el); }
  all() { return this.children.flatMap((c) => [c, ...c.all()]); }
  fits(part) {
    return [...part.matchAll(/#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]|^([a-z]\w*)/g)].every((m) => (m[1] ? this.id === m[1]
      : m[2] ? this.classList.contains(m[2]) : m[3] ? m[3] in this.attrs && (m[4] === undefined || this.attrs[m[3]] === m[4]) : this.tagName === m[5].toUpperCase()));
  }
  querySelectorAll(sel) {
    const parts = sel.trim().split(/\s+/);
    return this.all().filter((el) => {
      if (!el.fits(parts[parts.length - 1])) return false;
      let up = el.parent;
      for (let i = parts.length - 2; i >= 0; i--) {
        while (up && !up.fits(parts[i])) up = up.parent;
        if (!up) return false;
        up = up.parent;
      }
      return true;
    });
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  getElementById(id) { return this.all().find((e) => e.id === id) || null; }
  attachShadow() { this.shadowRoot = new El('shadow'); return this.shadowRoot; }
  addEventListener(type, fn) { (this.on[type] ||= []).push(fn); }
  fire(type, e) { (this.on[type] || []).forEach((fn) => { fn(e || {}); }); }
  click() { this.clicked = (this.clicked || 0) + 1; if (this.onclick) this.onclick(); }
  focus() { El.focused = this; }
  scrollIntoView() { this.scrolled++; }
  appendChild(el) { el.parent = this; this.childNodes.push(el); return el; }
  remove() { this.parent.childNodes = this.parent.childNodes.filter((n) => n !== this); }
  getRootNode() { return this.parent ? this.parent.getRootNode() : this; }
  get ownerDocument() { return { createElement: (t) => new El(t) }; }
}

const PARTS = ['ensCard', 'fhCard', 'rmStart', 'lessonsGrid', 'plCard', 'beatGate', 'start', 'setlistGoal', 'classGate', 'whoBar', 'qrShareBtn', 'metroBar', 'btn-toggle-mute', 'btn-toggle-font', 'playground', 'musicGames'];
const TABS = ['remediation', 'lessons', 'musicGames', 'beatMode', 'practice', 'playground', 'classMode', 'teacherReport'];

// A window with the practice page's landmarks, a history, and sound that is written down.
function makeWindow({ hash = '', state = null, saved = {}, broken = false } = {}) {
  const doc = new El('document');
  doc.documentElement = new El('html');
  doc.body = new El('body');
  doc.childNodes = [doc.body];
  doc.body.parent = doc;
  doc.body.innerHTML = `<main id="main">${TABS.map((t) => `<button id="tab-${t}">${t === 'lessons' ? '🎓 שיעורים מודרכים' : t}</button>`).join('')}${PARTS.map((p) => `<div id="${p}" aria-label="${p}"></div>`).join('')}<details id="mySong"></details></main><div id="mm-access">${['quiet', 'large', 'contrast', 'speak', 'wait'].map((k) => `<button data-acc="${k}"></button>`).join('')}</div>`;
  doc.createElement = (t) => new El(t);
  const data = { ...saved };
  const win = new El('window');
  Object.assign(win, {
    document: doc, scrollTo() {}, location: { hash, search: '', pathname: '/' },
    localStorage: { getItem: (k) => { if (broken) throw new Error('blocked'); return data[k] ?? null; }, setItem: (k, v) => { if (broken) throw new Error('blocked'); data[k] = v; } },
  });
  const entries = [{ state: null, hash: '' }, { state, hash }].slice(state ? 0 : 1);
  const go = (state, url) => { if (url !== undefined) win.location.hash = url.startsWith('#') ? url : ''; return { state, hash: win.location.hash }; };
  win.history = {
    get state() { return entries[entries.length - 1].state; },
    pushState(state, _, url) { entries.push(go(state, url)); },
    replaceState(state, _, url) { entries[entries.length - 1] = go(state, url); },
    back() { entries.pop(); const now = entries[entries.length - 1]; win.location.hash = now.hash; win.fire('popstate', { state: now.state }); },
  };
  return { win, doc, data };
}

const log = [];
function page(options = {}) {
  log.length = 0;
  const env = makeWindow(options);
  const store = {};
  Object.assign(globalThis, require('../src/lib/banks.js'), require('../src/lib/mastery.js'), require('../src/lib/adaptive.js'), require('../src/lib/mathBidi.js'));
  const access = require('../src/lib/access.js');
  const box = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  const node = () => ({ gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, frequency: { setValueAtTime(f) { log.push(['sound', f]); }, exponentialRampToValueAtTime() {} }, connect: (x) => x, disconnect() { log.push(['hush']); }, start() {}, stop() {} });
  const ac = { state: 'suspended', currentTime: 0, destination: {}, resume() { this.state = 'running'; }, createGain: () => ({ ...node(), context: ac }), createOscillator: node };
  let right = 0;
  Object.assign(globalThis, {
    selectedGrade: options.grade || 'ב', who: { name: options.name || '' }, KIND_HE: {},
    saveGrade(g) { globalThis.selectedGrade = g; },
    poolForSkill: (skill) => globalThis.rowsOf(skill, globalThis.selectedGrade),
    loadAccess: () => access.loadAccess(box), toggleAccess: (k) => access.toggleAccess(k, box),
    applyAccessToDocument: (p, d) => access.applyAccessToDocument(p, { body: Object.assign(d.body, { dataset: {} }) }),
    getSharedAudioContext: () => (options.noAudio ? null : ac),
    cancelSpeech() {}, speakHebrew: (t) => log.push(['speak', t]), stopItemMusic: () => log.push(['stop']),
    endTeacherSession: () => log.push(['end']), logTeacherItem: (row) => log.push(['row', row]), recordCorrect: () => log.push(['correct']),
    setlistNote() {}, paintMySong: (p) => log.push(['phrase', p.name]),
    MM_MASTERY_STREAK: { instrumentFor: () => 'piano', recordAnswer: (_, ok) => { right = ok ? right + 1 : 0; return right === 5 ? { unlocked: true, phrase: { name: 'תרועת פתיחה' } } : { unlocked: false }; } },
  });
  Object.defineProperty(env.doc.body, 'dataset', { value: {}, writable: true, configurable: true });
  env.win.MM_SONG_BOOT = require('../src/components/songHomeBoot.js');
  env.win.MM_SONG_ART = require('../src/components/songHomeArt.js');
  if (!options.hash) env.doc.documentElement.classList.add('sh-open');
  const home = require('../src/components/SongHome.js');
  env.mounted = home.mount(env.win);
  env.root = env.doc.getElementById('songHome')?.shadowRoot;
  env.$ = (s) => env.root.querySelector(s);
  env.open = () => env.doc.documentElement.classList.contains('sh-open');
  env.view = () => ['home', 'menu', 'play', 'end'].filter((id) => !env.$(`#${id}`).hidden).join();
  env.key = (key, extra) => env.win.fire('keydown', { key, stopPropagation() { log.push(['held']); }, composedPath: () => [{ tagName: 'BODY' }], ...extra });
  env.current = () => {
    const flat = (s) => s.replace(/\(כתבו בלי פסיק\)/, '').replace(/[\s?=\u2066-\u2069]/g, '');
    const q = flat(env.$('.q').textContent);
    return globalThis.itemsForGrade(globalThis.selectedGrade).find((it) => flat(it.prompt) === q);
  };
  return env;
}
const rows = () => log.filter(([k]) => k === 'row').map(([, r]) => r);
const type = (env, n) => { for (const d of String(n)) env.$(`.key[data-n="${d}"]`).click(); };

test('a round: hint after a first miss, the answer after a second, a song at the end', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const env = page({ name: 'נועה' });
  assert.equal(env.mounted, true);
  assert.equal(globalThis.KIND_HE.song, 'שיר של שמונה');
  assert.equal(env.view(), 'home');
  env.$('link').fire('load');
  assert.equal(env.$('.sh').style.visibility, '');
  assert.match(env.$('#who').textContent, /נועה/);
  env.$('.niche[data-s="multiplication"]').click();
  assert.equal(env.view(), 'play');
  const card = () => env.$('#hint').textContent;

  // 1: wrong, then right. The report keeps the first answer.
  let it = env.current();
  type(env, it.answer === 98 ? 99 : 98);
  env.$('#chk').click();
  assert.equal(card(), `כמעט! 🎵 ${it.hint}`);
  assert.equal(env.$('#dock').classList.contains('done'), false);
  assert.equal(env.$('#chk').disabled, true);
  type(env, it.answer);
  env.key('Enter');
  assert.match(card(), /נכון/);
  env.$('.key[data-n="1"]').click(); // locked: the answer stays
  assert.equal(env.$('#out').textContent, String(it.answer));
  assert.equal(rows().length, 1);
  assert.equal(rows()[0].correct, false);
  assert.equal(rows()[0].kind, 'song');
  assert.ok(card().includes(it.hint) && card().includes(`התשובה: ${it.answer}`));
  assert.equal(env.$('#chk').textContent, 'הבא');
  t.mock.timers.tick(60000);
  assert.equal(env.$('#chk').textContent, 'הבא', 'the explanation waits for the child');
  env.$('#chk').click();

  // 2: wrong twice. The answer is shown with its explanation, and the song gets a rest.
  it = env.current();
  for (let i = 0; i < 2; i++) { type(env, it.answer === 98 ? 99 : 98); env.$('#chk').click(); }
  assert.ok(card().startsWith('לא נורא.') && card().includes(it.hint) && card().includes(String(it.answer)));
  env.$('#chk').click();
  assert.equal(env.root.querySelectorAll('.staff .rest').length, 1);

  // 3 to 8: right at once, typed on the keyboard.
  for (let i = 0; i < 6; i++) {
    it = env.current();
    env.key('7');
    env.key('Backspace');
    env.$('#del').click();
    for (const d of String(it.answer)) env.key(d);
    env.key('Enter');
    assert.equal(env.$('#chk').textContent, i < 5 ? 'הבא' : 'סיום');
    env.key('Enter');
  }
  assert.equal(env.view(), 'end');
  assert.equal(rows().length, 8);
  assert.ok(rows().slice(2).every((r) => r.correct && r.skill === 'כפל'));
  assert.match(env.$('#end').textContent, /7 צלילים מתוך 8/);
  assert.match(env.$('.fresh').textContent, /תרועת פתיחה/);
  assert.ok(log.some(([k]) => k === 'phrase'));
  t.mock.timers.tick(5000);
  env.$('#again').click();
  t.mock.timers.tick(5000);
  env.$('#round').click();
  assert.equal(env.view(), 'play');
  env.$('#x').click();
  assert.equal(env.view(), 'home');
  assert.equal(JSON.parse(env.data['mm-song-v1']).got['ב:multiplication'], 7);
  assert.equal(env.root.querySelectorAll('.niche[data-s="multiplication"] .on').length, 7);
  assert.match(env.$('#goS').textContent, /7 צלילים/);
  env.$('#go').click();
  assert.equal(env.view(), 'play');
  env.key('Escape');
  assert.equal(env.view(), 'home');
});

test('all wrong still ends kindly, and all right says eight of eight', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const env = page({ grade: 'א', noAudio: true });
  for (const good of [false, true]) {
    env.$('.niche[data-s="addition"]').click();
    for (let i = 0; i < 8; i++) {
      const it = env.current();
      for (let k = 0; k < (good ? 1 : 2); k++) { type(env, good ? it.answer : 98765); env.$('#chk').click(); }
      env.$('#chk').click();
    }
    assert.match(env.$('#end').textContent, good ? /שמונה צלילים מתוך שמונה/ : /נגמר הסיבוב/);
    t.mock.timers.tick(5000);
    env.$('#out2').click();
    assert.equal(env.view(), 'home');
  }
  assert.ok(!log.some(([k]) => k === 'sound'));
});

test('drums in a counting question light up one by one, and reading aloud is kept', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const env = page({ grade: 'א' });
  globalThis.poolForSkill = () => globalThis.itemsForGrade('א').filter((it) => /🥁🥁/u.test(it.prompt));
  env.$('#more').click();
  for (const k of ['speak']) env.$(`.sets [data-set="${k}"]`).click();
  env.$('#mx').click();
  env.$('.niche[data-s="counting"]').click();
  assert.ok(log.some(([k, v]) => k === 'speak' && v.includes('🥁')));
  env.$('.say').click();
  t.mock.timers.tick(4000);
  const drums = env.root.querySelectorAll('.rowi svg');
  assert.ok(drums.length >= 2 && drums.every((d) => d.classList.contains('hit')));
  env.$('.tip').click();
  assert.ok(env.$('#hint').textContent.length > 2);
  globalThis.poolForSkill = () => [];
  env.$('#x').click();
  env.$('#go').click();
  assert.equal(env.view(), 'home', 'nothing to ask, nothing opens');
});

test('the options screen opens every part of the practice page, and home is one tap back', () => {
  const env = page();
  const tiles = env.root.querySelectorAll('[data-place]');
  tiles.forEach((tile, i) => {
    env.$('#all').click();
    assert.equal(env.view(), 'menu');
    tile.click();
    const [g, j] = tile.dataset.place.split('.');
    const place = require('../src/components/SongHome.js').PLACES[g].items[j];
    assert.equal(env.open(), false, place.name);
    assert.equal(env.doc.documentElement.classList.contains('sh-solo'), false, place.name);
    assert.equal(env.win.location.hash, `#tab-${place.tab}`);
    assert.ok(env.doc.getElementById(`tab-${place.tab}`).clicked, place.name);
    if (place.at) assert.ok(env.doc.getElementById(place.at).scrolled, place.name);
    if (place.press) assert.ok(env.doc.getElementById(place.press).clicked, place.name);
    if (i % 2) env.win.history.back();
    else env.doc.getElementById('shBack').click();
    assert.equal(env.open(), true);
    assert.equal(env.view(), 'home');
  });
  assert.equal(env.doc.getElementById('mySong').open, true);
});

test('home has the practice page under it: tabs and games open in place, and changes made there show on the shelf', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const env = page({ name: 'נועה' });
  const solo = () => env.doc.documentElement.classList.contains('sh-solo');
  const at = (id) => env.doc.getElementById(id);
  assert.equal(solo(), false);
  const areas = env.root.querySelectorAll('[data-area]');
  assert.equal(areas.length, 8);
  assert.match(areas[1].textContent, /^שיעורים מודרכים/);
  areas[4].click();
  t.mock.timers.tick(1);
  assert.equal(at('tab-musicGames').clicked, 1);
  assert.equal(at('musicGames').scrolled, 1);
  env.$('[data-game="fhCard"]').click();
  t.mock.timers.tick(1);
  assert.equal(at('fhCard').scrolled, 1);
  at('tab-musicGames').fire('click', { isTrusted: true }); // pressed by hand, in the bar at the bottom
  t.mock.timers.tick(1);
  assert.equal(at('musicGames').scrolled, 2);
  at('musicGames').hidden = true; // the adult gate asks first, and scrolls to itself
  areas[4].click();
  t.mock.timers.tick(1);
  assert.equal(at('musicGames').scrolled, 2);
  env.$('.btns [data-tab="classMode"]').click();
  t.mock.timers.tick(1);
  assert.equal(at('classGate').scrolled, 1);
  env.$('#who button').click();
  t.mock.timers.tick(1);
  assert.equal(at('whoBar').scrolled, 1);
  assert.equal(env.open(), true);
  env.key('5'); // the instruments of the practice page keep their keys
  assert.ok(!log.some(([k]) => k === 'held'));

  globalThis.selectedGrade = 'ד';
  globalThis.who.name = 'דנה';
  env.doc.fire('click');
  assert.match(env.$('#shelfT').textContent, /ד׳/);
  assert.match(env.$('#who').textContent, /דנה/);
  env.doc.body.classList.add('text-large');
  env.doc.fire('click');
  assert.ok(env.$('.sh').classList.contains('big'));

  env.win.location.hash = '#main'; // «דלגו לתוכן»
  env.win.fire('popstate', { state: null });
  assert.equal(env.open(), true);
  env.win.location.hash = '';
  env.$('#more').click();
  assert.equal(solo(), true);
  env.doc.fire('click');
  env.$('#mx').click();
  assert.equal(solo(), false);
  env.doc.fire('DOMContentLoaded');
  const order = env.doc.body.children.map((c) => c.id);
  assert.ok(order.indexOf('songHome') < order.indexOf('mm-access') && order.indexOf('songHome') < order.indexOf('main'));
});

test('a question brings its picture, its number strip and its musical way, open from the start', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const env = page();
  const item = { id: 'x', skill: 'addition', prompt: '300 + 6 = ? (כתבו בלי פסיק)', answer: 306, hint: 'מאות ויחידות', level: 1, musicNote: 'שלוש מאות ועוד שש' };
  let missing = true;
  const stubs = {
    poolForSkill: () => [item],
    setNumberPlay: (id, it) => { log.push(['strip', id, it.id]); env.doc.getElementById(id)._np = { stop() { log.push(['stripStop']); }, showMissing: (given) => { log.push(['missing', given]); return missing; } }; },
    setMusicWay: (id, it) => { log.push(['way', id]); const el = env.doc.getElementById(id); el.textContent = it.musicNote; el.classList.remove('hidden'); },
    renderWidget: (id, it, input) => log.push(['widget', id, input]),
    revealWidget: (id) => log.push(['reveal', id]),
    maybeHear: (it) => log.push(['hear', it.id]),
    answerOk: (it, given) => Number(given) === it.answer,
    answerHint: (it, given, ok) => (ok ? it.hint : `במקום ${given}`),
    musicSourceHtml: () => '<div class="music-src">מקור</div>',
  };
  Object.assign(globalThis, stubs);
  const did = (...want) => log.some((row) => want.every((v, i) => row[i] === v));
  try {
    env.$('#go').click();
    assert.ok(did('strip', 'shNumberPlay', 'x') && did('way', 'shWay') && did('widget', 'shWidget', 'shAnswer') && did('hear', 'x'));
    assert.equal(env.$('#music').hidden, false, 'nothing to press before the musical way shows');
    assert.match(env.doc.getElementById('shMusic').textContent, /שלוש מאות ועוד שש/);
    assert.equal(env.$('.q').textContent, '300 + 6 = ?');
    assert.equal(env.$('.card .note').textContent, '(כתבו בלי פסיק)');
    env.$('.tip').click();
    assert.equal(env.$('#hint').textContent, item.hint);

    // A picture fills the page's own field, and the answer box follows.
    env.doc.getElementById('shAnswer').value = '36';
    env.doc.fire('click');
    t.mock.timers.tick(1);
    assert.equal(env.$('#out').textContent, '36');
    env.$('#chk').click();
    assert.equal(env.$('#hint').textContent, 'כמעט! 🎵 במקום 36', 'the explanation of this mistake');
    assert.ok(did('missing', '36'), 'the missing notes are played');
    assert.equal(log.filter(([k]) => k === 'hear').length, 1);
    type(env, 360);
    env.$('#chk').click();
    assert.equal(env.$('#hint').textContent, 'לא נורא. במקום 360. התשובה: 306מקור');
    assert.ok(did('reveal', 'shWidget'));
    assert.equal(env.$('.q').textContent, '300 + 6 = 306', 'the same exercise in plain notation');
    env.$('#chk').click();
    missing = false; // a question without a strip is played once more
    type(env, 5);
    env.$('#chk').click();
    assert.equal(log.filter(([k]) => k === 'hear').length, 3);
    env.$('#x').click();
    assert.ok(did('stripStop'));
  } finally {
    for (const k of Object.keys(stubs)) delete globalThis[k];
  }
});

test('fractions, remainders, words and options each get their own way to answer', () => {
  const env = page();
  const ask = (extra) => { globalThis.poolForSkill = () => [{ id: 'x', skill: 'fractions', hint: 'רמז', level: 1, ...extra }]; env.$('#go').click(); };
  const marks = () => env.root.querySelectorAll('#marks button');
  ask({ prompt: 'כתבו כמספר מעורב: 7/4', answer: '1 ו־3/4' });
  type(env, 1);
  marks()[3].click();
  type(env, 3);
  env.key('/');
  type(env, 4);
  assert.equal(env.$('#out').textContent, '1 ו־3/4');
  env.$('#del').click();
  assert.equal(env.$('#out').textContent, '1 ו־3/');
  type(env, 4);
  env.$('#chk').click();
  assert.match(env.$('#hint').textContent, /^נכון!/);
  env.$('#x').click();

  ask({ skill: 'division', prompt: '9 בתיבות של 4? (כתבו כמו 3 שארית 2)', answer: '2 שארית 1' });
  assert.equal(marks().length, 1);
  type(env, 2);
  marks()[0].click();
  env.$('#del').click();
  assert.equal(env.$('#out').textContent, '2');
  marks()[0].click();
  type(env, 1);
  env.key('Enter');
  assert.match(env.$('#hint').textContent, /^נכון!/);
  env.$('#x').click();

  ask({ skill: 'geometry', prompt: 'זווית של 30 — חדה, ישרה או קהה?', answer: 'חדה' });
  const options = env.root.querySelectorAll('#options button');
  assert.deepEqual(options.map((b) => b.textContent), ['חדה', 'ישרה', 'קהה']);
  assert.equal(env.$('#keys').hidden, true);
  env.key('5'); // no keys here
  options[1].click();
  assert.match(env.$('#hint').textContent, /^כמעט!/);
  options[0].click();
  assert.match(env.$('#hint').textContent, /^נכון!/);
  options[1].click();
  assert.equal(env.$('#out').textContent, 'חדה', 'answered once');
  env.$('#x').click();

  ask({ skill: 'geometry', prompt: 'האם זו זווית ישרה? (כן/לא)', answer: 'לא' });
  env.root.querySelectorAll('#options button')[0].click();
  assert.match(env.$('#hint').textContent, /^לא נורא/, 'with two options a second try would be no question');
  env.$('#x').click();

  ask({ skill: 'geometry', prompt: 'צורה עם 6 צלעות, איך קוראים לה?', answer: 'משושה' });
  const field = env.doc.getElementById('shAnswer');
  assert.equal(field.hidden, false);
  field.value = 'משושה';
  env.key('7', { composedPath: () => [field] }); // typed into the box, not played
  assert.equal(field.value, 'משושה');
  return new Promise((ok) => { env.doc.fire('input'); setTimeout(ok, 5); }).then(() => {
    env.key('Enter', { composedPath: () => [field] });
    assert.match(env.$('#hint').textContent, /^נכון!/);
  });
});

test('back and forward between the two pages follow the address', () => {
  const env = page({ hash: '#tab-lessons' });
  assert.equal(env.open(), false);
  assert.equal(env.doc.getElementById('tab-lessons').clicked, 1);
  env.key('5'); // the practice page keeps its own keys
  assert.ok(!log.some(([k]) => k === 'held'));
  env.win.fire('popstate', { state: null });
  assert.equal(env.open(), false);
  env.doc.getElementById('shBack').click();
  assert.equal(env.open(), true);
  env.win.history.back();
  assert.equal(env.open(), false);
  assert.equal(env.doc.getElementById('tab-lessons').clicked, 2);
  const report = page({ hash: '#tab-teacherReport' });
  assert.equal(report.doc.getElementById('tab-teacherReport').clicked, undefined, 'the page opens it behind the adult gate');
  report.doc.getElementById('shBack').click();
  report.$('#more').click();
  report.win.history.pushState({ sh: 'play' }, '');
  report.win.history.back(); // back lands on the options screen when that is where the child was
  assert.equal(report.view(), 'menu');
  report.$('#mx').click();
  assert.equal(report.view(), 'home');
});

test('back from a page the options screen links to opens the options screen; a reload inside a round opens home', () => {
  const options = page({ state: { sh: 'menu' } });
  assert.equal(options.view(), 'menu');
  options.$('#mx').click();
  assert.equal(options.view(), 'home');
  const round = page({ state: { sh: 'play' } });
  assert.equal(round.view(), 'home');
  assert.equal(round.win.history.state, null);
});

test('settings: sound, large letters and contrast, shared with the practice page', () => {
  const env = page();
  const pressed = (k) => env.doc.querySelector(`#mm-access [data-acc="${k}"]`).getAttribute('aria-pressed');
  env.$('#snd').click();
  assert.equal(pressed('quiet'), 'true');
  assert.equal(env.$('#snd').getAttribute('aria-label'), 'להפעיל צלילים');
  env.$('#snd').click();
  assert.ok(log.some(([k]) => k === 'sound'));
  env.$('#big').click();
  assert.equal(pressed('large'), 'true');
  assert.ok(env.$('.sh').classList.contains('big'));
  env.$('#big').click();
  env.doc.body.classList.add('text-large'); // the practice page's own large-text button
  env.$('#big').click();
  assert.equal(env.doc.getElementById('btn-toggle-font').clicked, 1);
  env.win.__mmAudioMuted = true; // and its own mute
  env.$('#snd').click();
  assert.equal(env.doc.getElementById('btn-toggle-mute').clicked, 1);
  env.$('[data-set="contrast"]').click();
  assert.ok(env.$('.sh').classList.contains('hc'));
  env.key('5');
  env.$('#grades').children[5].click();
  assert.equal(globalThis.selectedGrade, 'ו');
  assert.match(env.$('#shelfT').textContent, /ו׳/);
  env.doc.hidden = true;
  env.doc.fire('visibilitychange');
});

test('blocked storage still plays, and a missing piece leaves the practice page alone', () => {
  const env = page({ broken: true });
  env.$('#go').click();
  assert.equal(env.view(), 'play');
  env.key('5', { ctrlKey: true });
  assert.equal(env.$('#out').textContent, '');
  const { win } = makeWindow();
  assert.equal(require('../src/components/SongHome.js').mount(win), false);
});

test('the answer box takes twelve signs, drops a leading zero, and a long question gets smaller letters', () => {
  const saved = JSON.stringify({ got: { 'ב:addition': 1 }, last: { ב: 'addition' } });
  const env = page({ saved: { 'mm-song-v1': saved } });
  assert.match(env.$('#goS').textContent, /צליל אחד/);
  const long = globalThis.itemsForGrade('ב').filter((it) => it.prompt.length > 70).slice(0, 1);
  const item = long[0] || { ...globalThis.itemsForGrade('ב')[0], id: 'long', widget: undefined, answer: 7, prompt: `כמה פְעָמוֹת יש? ${'תוף ועוד תוף, '.repeat(6)}` };
  globalThis.poolForSkill = () => [item];
  env.$('#go').click();
  assert.ok(env.$('.q').classList.contains('long'));
  type(env, '01234567890123');
  assert.equal(env.$('#out').textContent, '123456789012');
});

test('the boot script opens the song home, and gives the practice page back if it did not start', () => {
  const { start } = require('../src/components/songHomeBoot.js');
  const run = (hash, home) => {
    const { win, doc } = makeWindow({ hash });
    win.MM_SONG_HOME = home;
    start(win);
    const first = doc.documentElement.classList.contains('sh-open');
    assert.equal(doc.documentElement.classList.contains('sh-solo'), first, 'nothing flashes before the song home is there');
    win.fire('load');
    return [first, doc.documentElement.classList.contains('sh-open')];
  };
  assert.deepEqual(run('', { mounted: true }), [true, true]);
  assert.deepEqual(run('', { mounted: false }), [true, false]);
  assert.deepEqual(run('', undefined), [true, false]);
  assert.deepEqual(run('#tab-lessons', undefined), [false, false]);
});

test('grade א׳: beats open the round, fade, come back after a mistake, and a twin follows without them', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const pass = (ms) => { for (let i = 0; i < ms; i += 50) t.mock.timers.tick(50); }; // beat after beat
  // The round is shuffled (pickRound draws on Math.random), and this
  // narrative needs one fixed draw: an opener with a beat plan, a third
  // item whose pad opens on a mistake, and a fifth that twins the third.
  // The bank's worked example א-addition-1210 ('ראו: 3 תופים ועוד 2
  // פעמונים הם 5 צלילים') states its sum in the prompt, so it has no
  // beat plan by design — unseeded, this test failed whenever the
  // shuffle opened the round with it. Pin the draw; restore after.
  const realRandom = Math.random;
  let seedState = 4;
  Math.random = () => {
    seedState |= 0; seedState = (seedState + 0x6D2B79F5) | 0;
    let x = Math.imul(seedState ^ (seedState >>> 15), 1 | seedState);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  t.after(() => { Math.random = realRandom; });
  const env = page({ grade: 'א' });
  globalThis.MM_SONG_HOME = require('../src/components/SongHome.js');
  globalThis.MM_BEAT_STEPS = env.win.MM_BEAT_STEPS = require('../src/components/BeatStepsPad.js');
  t.after(() => { delete globalThis.MM_BEAT_STEPS; delete globalThis.MM_SONG_HOME; });
  const { plan } = require('../src/lib/music/beatSteps.js');
  // The round is drawn at random. A worked example shows its answer and has no beats to play, so it stays out of this one.
  const pool = globalThis.poolForSkill;
  globalThis.poolForSkill = (skill) => pool(skill).filter((it) => it.kind !== 'worked_example');
  env.$('.niche[data-s="addition"]').click();
  const pad = () => env.$('.bs'), shut = () => pad().classList.contains('shut'), drum = () => env.$('.bs-drum');
  const solve = () => { const it = env.current(); type(env, it.answer); env.$('#chk').click(); pass(4000); env.$('#chk').click(); return it; };

  // 1: open from the start. The known part sounds, then each tap adds one beat, and the sum appears at the end.
  const first = env.current(), spec = plan(first), taps = spec.rows.flatMap((r) => r.cells).filter((c) => c.does).length;
  assert.equal(shut(), false);
  pass(9000);
  assert.ok(pad().classList.contains('wait'));
  for (let i = 0; i < taps; i++) drum().click();
  assert.equal(env.root.querySelectorAll('.bs-c.done').length + env.root.querySelectorAll('.bs-c.off').length, taps);
  assert.ok(pad().classList.contains('full'));
  type(env, first.answer);
  env.$('#chk').click();
  assert.match(env.$('.q').textContent + env.$('.bs-say').textContent, new RegExp(`${first.answer}`));
  pass(4000);
  env.$('#chk').click(); // «הבא»
  solve();

  // 3: closed. A mistake opens the beats, and the text hint is kept for the second press on «רמז».
  const third = env.current();
  // A hint that is the answer waits for the second press, and what that press
  // shows is a fixed line — written out here on purpose. Deriving it from
  // MM_BEAT_STEPS.tip() would compare the code to itself: a wrong hint would
  // pass. If the designed line ever changes, this test must be updated by hand.
  const told = 'תופפו, וספרו בקול כל נקישה.';
  assert.equal(shut(), true);
  type(env, third.answer === 98 ? 99 : 98);
  env.$('#chk').click();
  assert.equal(shut(), false);
  assert.match(env.$('.bs-say').textContent, /עוֹד לֹא/);
  assert.notEqual(env.$('#hint').textContent, told);
  env.$('.tip').click();
  assert.equal(env.$('#hint').textContent, told);
  type(env, third.answer);
  env.$('#chk').click();
  pass(4000);
  env.$('#chk').click(); // «הבא»
  solve();

  // 5: the twin, with other numbers and without beats.
  const alone = env.current();
  assert.equal(shut(), true);
  assert.equal(plan(alone).kind, plan(third).kind);
  assert.notEqual(alone.prompt, third.prompt);

  // Twice wrong: the way is counted on the beats before the round goes on.
  for (let i = 0; i < 2; i++) { type(env, alone.answer === 98 ? 99 : 98); env.$('#chk').click(); }
  pass(5000);
  assert.ok(env.root.querySelectorAll('.bs-c.counted').length > 0);
});

test('grade א׳: as many beats sound as are played, a shape is walked around, and quiet mode only shows them', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const env = page({ grade: 'א' }), pads = require('../src/components/BeatStepsPad.js'), played = [];
  globalThis.playVoice = (_, voice, hz) => played.push([voice, hz]);
  t.after(() => { delete globalThis.playVoice; delete globalThis.__mmAudioMuted; });
  const show = (prompt) => {
    const card = env.doc.createElement('div');
    card.innerHTML = '<p class="q"></p><div class="ans"></div>';
    const pad = pads.mount(card, globalThis.itemsForGrade('א').find((it) => it.prompt === prompt), { at: 0, round: [] });
    for (let i = 0; i < 8000; i += 50) t.mock.timers.tick(50);
    return { card, pad };
  };
  show('2 + 3 = ?');
  assert.equal(played.length, 2);
  played.length = 0;
  const { card } = show('למחומש יש כמה צלעות?');
  assert.equal(card.querySelectorAll('line').length, 5);
  assert.equal(played.length, 0);
  for (let i = 0; i < 5; i++) card.querySelector('.bs-drum').click();
  assert.equal(played.length, 5);
  played.length = 0;
  globalThis.__mmAudioMuted = true;
  const still = show('2 + 3 = ?');
  still.card.querySelector('.bs-drum').click();
  assert.equal(still.card.querySelectorAll('.done').length, 1);
  assert.equal(played.length, 0);
});

// ---------- the live round, saved and resumed ----------
// The round writes its `live` snapshot into the same store at the three
// moments that change it — a round opens, a question is presented, an
// answer settles — and clears it when the round ends or is left on
// purpose. A reload paints the offer card on home; only its button
// resumes. (The stored form itself is locked in songSession.test.js.)
const banksForSeed = require('../src/lib/banks.js');
function seedLive(over = {}) {
  const items = banksForSeed.itemsForGrade('ב').filter((it) => it.skill === 'multiplication').slice(0, 8);
  const live = { v: 1, at: Date.now(), grade: 'ב', skill: 'multiplication', key: 'ב:multiplication', ids: items.map((it) => it.id), i: 2, notes: [3, null], phase: 'ask', given: '', level: items[2].level, ...over };
  return { items, saved: { 'mm-song-v1': JSON.stringify({ got: {}, last: {}, hist: {}, live }) } };
}
const storedLive = (env) => JSON.parse(env.data['mm-song-v1']).live;

test('a round writes its live snapshot as it goes: open, question, settled answer', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const env = page({ name: 'נועה' });
  env.$('.niche[data-s="multiplication"]').click();
  let live = storedLive(env);
  assert.equal(live.skill, 'multiplication', 'written when the round opens');
  assert.equal(live.i, 0);
  assert.equal(live.phase, 'ask', 'the first question is presented');
  assert.equal(live.ids.length, 8);
  const it = env.current();
  assert.equal(live.ids[0], it.id, 'the snapshot names the very item on screen');
  type(env, it.answer);
  env.$('#chk').click();
  live = storedLive(env);
  assert.equal(live.phase, 'done', 'written again when the answer settles');
  assert.equal(live.notes.length, 1, 'the note the answer won is in the snapshot');
  assert.equal(live.given, String(it.answer), 'and the answer the child gave');
  env.$('#chk').click();
  live = storedLive(env);
  assert.equal(live.i, 1, 'advancing writes the next question');
  assert.equal(live.phase, 'ask');
});

test('finishing a round clears the snapshot; leaving mid-round keeps it and offers the card', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const env = page({ grade: 'א', noAudio: true });
  env.$('.niche[data-s="addition"]').click();
  assert.ok(storedLive(env), 'a round is live');
  env.$('#x').click();
  assert.ok(storedLive(env), 'leaving mid-round keeps the snapshot — an accidental exit must not lose the round');
  assert.equal(env.$('#resume').hidden, false, 'the resume card is offered after the exit');
  env.$('#resumeNew').click();
  assert.equal(storedLive(env), null, 'choosing to start over is what clears it');
  env.$('.niche[data-s="addition"]').click();
  for (let i = 0; i < 8; i++) {
    const it = env.current();
    type(env, it.answer);
    env.$('#chk').click();
    env.$('#chk').click();
  }
  assert.equal(env.view(), 'end');
  assert.equal(storedLive(env), null, 'a finished round clears it too');
});

test('a saved round is offered on home, and only the button resumes it — onto the same item', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { items, saved } = seedLive();
  const env = page({ saved });
  assert.equal(env.view(), 'home');
  assert.equal(env.$('#resume').hidden, false, 'the card is painted');
  assert.match(env.$('#resumeT').textContent, /כפל/);
  assert.match(env.$('#resumeT').textContent, /שאלה 3 מתוך 8/);
  assert.match(env.$('#resumeT').textContent, /1 צלילים בשיר/, 'one note won, one rest');
  assert.equal(env.$('#play').hidden, true, 'nothing resumes on its own');
  env.$('#resumeGo').click();
  assert.equal(env.view(), 'play');
  assert.equal(env.current().id, items[2].id, 'resumed onto the same item');
  assert.equal(env.$('#staff').getAttribute('aria-label'), '1 צלילים בשיר, שאלה 3 מתוך 8');
  const it = env.current();
  type(env, it.answer);
  env.$('#chk').click();
  assert.equal(storedLive(env).notes.length, 3, 'the resumed round keeps writing where it left off');
});

test('a round saved on the answer screen resumes on the NEXT question, and the card says so', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { items, saved } = seedLive({ i: 1, notes: [5, 2], phase: 'done', given: null });
  saved['mm-song-v1'] = JSON.stringify({ got: {}, last: {}, hist: {}, live: { ...JSON.parse(saved['mm-song-v1']).live, given: String(items[1].answer) } });
  const env = page({ saved });
  assert.match(env.$('#resumeT').textContent, /ממשיכים משאלה 3 מתוך 8/, 'the card names the question the child will land on');
  env.$('#resumeGo').click();
  assert.equal(env.view(), 'play');
  assert.equal(env.current().id, items[2].id, 'the next unanswered question, not the answered one again');
  assert.equal(env.$('#staff').getAttribute('aria-label'), '2 צלילים בשיר, שאלה 3 מתוך 8', 'the notes the child already won are kept');
});

test('starting over from the card clears the snapshot and hides the card', () => {
  const { saved } = seedLive();
  const env = page({ saved });
  assert.equal(env.$('#resume').hidden, false);
  env.$('#resumeNew').click();
  assert.equal(storedLive(env), null);
  assert.equal(env.$('#resume').hidden, true);
  assert.equal(env.view(), 'home');
});

test('an expired or moved snapshot is never offered', () => {
  const old = seedLive({ at: Date.now() - 13 * 60 * 60 * 1000 });
  assert.equal(page({ saved: old.saved }).$('#resume').hidden, true, 'older than twelve hours: no card');
  const moved = seedLive();
  moved.saved['mm-song-v1'] = JSON.stringify({ got: {}, last: {}, hist: {}, live: { ...JSON.parse(moved.saved['mm-song-v1']).live, ids: [...moved.items.slice(0, 7).map((it) => it.id), 'א-counting-999999'] } });
  const env = page({ saved: moved.saved });
  env.$('#resumeGo').click();
  assert.equal(env.view(), 'home', 'an item the bank no longer holds drops the round instead of resuming it');
  assert.equal(storedLive(env), null, 'and the torn snapshot is cleared');
});

test('grade א׳: a pattern is answered with a picture, and the answer shows the sign and not its keypad number', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const pass = (ms) => { for (let i = 0; i < ms; i += 50) t.mock.timers.tick(50); };
  const env = page({ grade: 'א' });
  globalThis.MM_BEAT_STEPS = env.win.MM_BEAT_STEPS = require('../src/components/BeatStepsPad.js');
  t.after(() => { delete globalThis.MM_BEAT_STEPS; });
  const { plan } = require('../src/lib/music/beatSteps.js');
  const { sign } = require('../src/lib/music/pictureSteps.js');
  // One question, so the shuffle has nothing to change: drum, bell, drum, bell, drum, and then?
  const it = globalThis.itemsForGrade('א').find((x) => plan(x)?.count === 'sign');
  globalThis.poolForSkill = () => [it];
  env.$('.niche[data-s="counting"]').click();
  const spec = plan(it), right = spec.choices.find((c) => c.code === spec.value), wrong = spec.choices.find((c) => c.code !== spec.value);
  const picks = () => env.root.querySelectorAll('.bs-pick button'), pick = (c) => picks().find((b) => b.dataset.code === String(c.code)).click();
  assert.equal(picks().length, spec.choices.length);
  pick(wrong);
  assert.equal(env.$('#out').textContent, wrong.name);
  pick(right); // the first pick is taken back
  assert.equal(env.$('#out').textContent, right.name);
  assert.deepEqual(picks().filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.code), [String(right.code)]);
  env.$('#chk').click();
  pass(300);
  assert.equal(rows()[0].correct, true);
  assert.equal(env.$('#out').textContent, right.name);
  assert.ok(env.root.querySelectorAll('i.bs-c').every((c) => c.textContent !== '?'), 'the sign stands in the empty place');
  assert.ok(sign(right.name));
});
