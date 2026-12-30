// MelodyMath — printable sheets from the same bank the tablet uses.
//
// A 4-week trial on one tablet still leaves other kids waiting. Paper that
// matches the on-screen prompts is the fallback, not a second curriculum.
// No mastery language. The answer key is a second page the teacher can omit.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const BANKS = (typeof module === 'object' && module.exports)
    ? require('./banks')
    : (typeof globalThis !== 'undefined' ? globalThis : {});
  const BIDI = (typeof module === 'object' && module.exports)
    ? require('./mathBidi')
    : (typeof globalThis !== 'undefined' ? globalThis : {});
  const DATA_WORLDS = (typeof module === 'object' && module.exports)
    ? (function () { try { return require('./music/dataWorlds'); } catch (_e) { return null; } })()
    : (typeof globalThis !== 'undefined' ? (globalThis.MM_DATA_WORLDS || null) : null);
  const DECIMAL_WORLDS = (typeof module === 'object' && module.exports)
    ? (function () { try { return require('./music/decimalWorlds'); } catch (_e) { return null; } })()
    : (typeof globalThis !== 'undefined' ? (globalThis.MM_DECIMAL_WORLDS || null) : null);
  const MEASURE = (typeof module === 'object' && module.exports)
    ? (function () { try { return require('./measure'); } catch (_e) { return null; } })()
    : (typeof globalThis !== 'undefined' ? globalThis : null);
  const CURRICULUM = (typeof module === 'object' && module.exports)
    ? (function () { try { return require('./curriculum'); } catch (_e) { return null; } })()
    : (typeof globalThis !== 'undefined' ? globalThis : null);

  function sanitizeAnonymousNickname(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    // Reject emails, phone/ID numbers (7+ digits), or multi-word real names
    if (/@/.test(s) || /\d{7,}/.test(s) || /\s/.test(s)) return '';
    return /^[#א-תA-Za-z0-9_-]{1,16}$/.test(s) ? s : '';
  }

  function clampCount(n) {
    const v = Math.round(Number(n));
    if (!Number.isFinite(v)) return 4;
    return Math.min(24, Math.max(4, v));
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"'©®™]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '©': '&copy;', '®': '&reg;', '™': '&trade;' })[c];
    });
  }

  function poolFor(opts) {
    const pack = (opts && opts.pack) || 'class';
    const grade = opts && opts.grade;
    if (pack === 'diag') return BANKS.diagnosticItems(grade);
    if (pack === 'practice') return BANKS.practiceItems(opts.skills, grade);
    if (pack === 'grade' && grade) return BANKS.practiceForGrade(grade);
    if (pack === 'gapTargeted' || pack === 'gaps' || pack === 'dataTimeGaps' || pack === 'classGaps'
      || pack === 'remediation' || pack === 'remediationTargeted') {
      return BANKS.gapTargetedItems(opts);
    }
    return BANKS.classItems();
  }

  function resolveRemediationPlan(opts) {
    const o = opts || {};
    const cur = CURRICULUM || (typeof globalThis !== 'undefined' ? globalThis : null);
    if (!cur || typeof cur.remediationTopicsForErrors !== 'function') {
      return { steps: [], drills: [], topics: [], totalErrors: 0 };
    }
    const rawErrors = Array.isArray(o.errors) && o.errors.length
      ? o.errors
      : (Array.isArray(o.history) ? o.history : []);
    if (!rawErrors.length) return { steps: [], drills: [], topics: [], totalErrors: 0 };
    return cur.remediationTopicsForErrors(rawErrors, { grade: o.grade, minCount: o.minCount });
  }

  function buildWorksheet(opts) {
    const o = opts || {};
    const isGapPack = o.pack === 'gapTargeted' || o.pack === 'gaps' || o.pack === 'dataTimeGaps' || o.pack === 'classGaps';
    const isRemediation = o.pack === 'remediation' || o.pack === 'remediationTargeted';
    const count = o.pack === 'diag' ? Math.max(4, poolFor(o).length) : clampCount(o.count);
    const seed = (Number(o.seed) || 1) >>> 0;
    const rand = mulberry32(seed || 1);
    const pool = poolFor(o);
    const remPlan = (isRemediation || isGapPack) ? resolveRemediationPlan(o) : { steps: [], drills: [], topics: [], totalErrors: 0 };

    // No PII for gap-targeted or remediation sheets: anonymous nickname and classCode only, no real names
    const isAnon = isGapPack || isRemediation || !!o.noPii || !!o.anonymous;
    const rawNick = String(o.nickname || o.studentNick || '').trim();
    const nickname = isAnon
      ? (sanitizeAnonymousNickname(rawNick) || sanitizeAnonymousNickname(o.studentName))
      : rawNick;
    const studentName = isAnon ? '' : String(o.studentName || '').trim();
    const classCode = String(o.classCode || '').trim();

    if (!pool.length && !remPlan.drills.length) {
      return {
        title: 'MelodyMath — דף עבודה',
        note: 'אין פריטים בחבילה שנבחרה.',
        pack: o.pack || 'class',
        seed: seed,
        withAnswers: !!o.withAnswers,
        studentName: studentName,
        nickname: nickname,
        classCode: classCode,
        noPii: isAnon,
        remediationSteps: [],
        remediationTopics: [],
        items: [],
      };
    }
    const shuffled = shuffle(pool, rand);
    const items = [];
    const seenPrompts = Object.create(null);
    if (remPlan.drills.length) {
      for (let i = 0; i < remPlan.drills.length && items.length < count; i++) {
        const d = remPlan.drills[i];
        if (d && d.prompt && !seenPrompts[d.prompt]) {
          seenPrompts[d.prompt] = true;
          items.push(d);
        }
      }
    }
    if (shuffled.length) {
      for (let i = 0; i < shuffled.length && items.length < count; i++) {
        const it = shuffled[i];
        if (it && it.prompt && !seenPrompts[it.prompt]) {
          seenPrompts[it.prompt] = true;
          items.push(it);
        }
      }
      let idx = 0;
      while (items.length < count) {
        items.push(shuffled[idx % shuffled.length]);
        idx += 1;
      }
    }
    const packHe = o.pack === 'diag'
      ? ('אבחון כיתה ' + (o.grade || 'א') + '׳')
      : o.pack === 'practice'
        ? 'תרגול אישי'
        : o.pack === 'grade'
          ? ('בנק כיתה ' + (o.grade || '') + '׳')
          : isRemediation
            ? ('מסלול תיקון ממוקד — מדידות ושברים עשרוניים' + (o.grade ? ' · כיתה ' + o.grade + '׳' : ''))
            : isGapPack
              ? ('חבילה ממוקדת פערים — עולמות נתונים וזמן' + (o.grade ? ' · כיתה ' + o.grade + '׳' : ''))
              : 'מצב כיתה (א׳ · מנייה · חיבור · חיסור · ישר)';
    return {
      title: 'MelodyMath — דף עבודה',
      note: 'אותם תרגילים כמו במסך (' + packHe + '). זה דף עבודה, לא מבחן ולא הוכחת יעילות.',
      pack: o.pack || 'class',
      seed: seed,
      withAnswers: !!o.withAnswers,
      studentName: studentName,
      nickname: nickname,
      classCode: classCode,
      noPii: isAnon,
      remediationSteps: remPlan.steps,
      remediationTopics: remPlan.topics,
      items: items,
    };
  }

  function printableWidget(it) {
    if (it && it.chart && it.widget === 'pictogram') {
      const chart = it.chart;
      const key = Number(chart.key);
      const unit = Number.isFinite(key) && key > 0 ? key : 1;
      const icon = escapeHtml(chart.icon);
      const rows = (Array.isArray(chart.rows) ? chart.rows : []).map(function (row) {
        const count = Number(row.count);
        const copies = Number.isFinite(count) ? Math.max(0, Math.ceil(count / unit)) : 0;
        return '<div class="sheet-widget-row">' + escapeHtml(row.label) + ' ' + Array(copies + 1).join(icon) + '</div>';
      }).join('');
      return rows ? '<div class="sheet-widget sheet-pictogram">' + rows + '</div>' : '';
    }
    if (it && it.chart && it.widget === 'barchart') {
      const bars = (Array.isArray(it.chart.bars) ? it.chart.bars : []).map(function (bar) {
        return '<div class="sheet-widget-row">' + escapeHtml(bar.label) + ' ' + escapeHtml(bar.value) + '</div>';
      }).join('');
      return bars ? '<div class="sheet-widget sheet-barchart">' + bars + '</div>' : '';
    }
    if (it && it.ruler) {
      const meas = MEASURE || (typeof globalThis !== 'undefined' ? globalThis : null);
      if (it.ruler.unit === 'cm' && meas && typeof meas.renderRulerHtml === 'function') {
        return '<div class="sheet-widget sheet-ruler sheet-ruler-cm">' + meas.renderRulerHtml(it.ruler) + '</div>';
      }
      const length = Number(it.ruler.length);
      const copies = Number.isFinite(length) ? Math.max(0, Math.ceil(length)) : 0;
      return '<div class="sheet-widget sheet-ruler">' + Array(copies + 1).join('🟫') + '</div>';
    }
    if (it && (it.widget === 'clock' || it.clock)) {
      const h = Math.round(Number(it.clock && it.clock.hour)) || 12;
      // the clock face can show minutes too (2:50), so the print must not round it to 2:00
      const mi = Math.round(Number(it.clock && it.clock.minute)) || 0;
      const t = h + ':' + (mi < 10 ? '0' : '') + mi;
      return '<div class="sheet-widget sheet-clock" role="img" aria-label="שעון: שעה ' + t + '">'
        + '<div class="sheet-clock-box" style="display:inline-flex;align-items:center;gap:6px;border:1px solid #777;border-radius:8px;padding:4px 8px;font-size:0.9rem">'
        + '<span>🕒 שעה במחוגים: <b>' + t + '</b></span>'
        + '</div>'
        + '</div>';
    }
    const dw = DATA_WORLDS || (typeof globalThis !== 'undefined' ? globalThis.MM_DATA_WORLDS : null);
    if (dw && typeof dw.printableWidget === 'function') {
      const w = dw.printableWidget(it);
      if (w) return w;
    }
    const decw = DECIMAL_WORLDS || (typeof globalThis !== 'undefined' ? globalThis.MM_DECIMAL_WORLDS : null);
    if (decw && typeof decw.printableWidget === 'function') {
      const w2 = decw.printableWidget(it);
      if (w2) return w2;
    }
    return '';
  }

  function renderWorksheetHtml(sheet) {
    const s = sheet || buildWorksheet({});
    const nick = s.noPii ? sanitizeAnonymousNickname(s.nickname) : (s.nickname || '');
    const displayName = s.noPii ? (nick ? 'כינוי: ' + nick : '') : (nick || s.studentName);
    const whoParts = [];
    if (displayName) whoParts.push(displayName);
    if (s.classCode) whoParts.push('קוד כיתה: ' + s.classCode);
    const who = whoParts.join(' · ');

    const nickFields = '<p class="sheet-nick-fields" dir="rtl">הכינוי שלי: '
      + (nick ? escapeHtml(nick) : '___________')
      + ' | קוד כיתה: '
      + (s.classCode ? escapeHtml(s.classCode) : '___________')
      + '</p>'
      + '<p class="sheet-nick-hint" dir="rtl">כתבו כינוי, לא שם אמיתי</p>';
    const remSummary = Array.isArray(s.remediationSteps) && s.remediationSteps.length
      ? '<div class="sheet-remediation-summary" dir="rtl"><p class="sheet-remediation-title">מוקדי חזרה מותאמים לטעויות חוזרות:</p><ul>'
        + s.remediationSteps.map(function (st) {
          const label = st.topic ? (st.topic + ' — ' + st.remediationHe) : st.remediationHe;
          return '<li>' + escapeHtml(label) + '</li>';
        }).join('')
        + '</ul></div>'
      : '';
    const head = '<p class="sheet-kicker">' + escapeHtml(s.title) + (who ? ' — ' + escapeHtml(who) : '') + '</p>'
      + nickFields
      + '<p class="sheet-note">' + escapeHtml(s.note) + '</p>'
      + remSummary;
    const blanks = s.items.map(function (it, i) {
      const remNote = it && it.remediationNote
        ? '<p class="sheet-remediation-note" dir="rtl">' + escapeHtml(it.remediationNote) + '</p>'
        : '';
      return '<div class="sheet-item"><span class="n">' + (i + 1) + '.</span> '
        + '<span class="tag">' + escapeHtml(it.he || it.skill || '') + '</span> '
        + '<p class="prompt">' + BIDI.mathHtml(it.prompt) + '</p>'
        + remNote
        + printableWidget(it)
        + '<div class="sheet-blank">תשובה: ________________</div></div>';
    }).join('');
    let html = '<div class="sheet-page" dir="rtl">' + head + '<div class="sheet-grid">' + blanks + '</div></div>';
    if (s.withAnswers) {
      const key = s.items.map(function (it, i) {
        return '<li>' + (i + 1) + '. ' + BIDI.mathHtml(String(it.answer))
          + (it.hint ? ' <span class="sheet-hint">(' + BIDI.mathHtml(it.hint) + ')</span>' : '')
          + '</li>';
      }).join('');
      html += '<div class="sheet-key" dir="rtl"><h3>מחוון למורה — לא לחלק לתלמידים</h3><ol>' + key + '</ol></div>';
    }
    return html;
  }

  function buildGapTargetedWorksheet(opts) {
    const o = Object.assign({}, opts || {}, { pack: 'gapTargeted' });
    return buildWorksheet(o);
  }

  function buildRemediationWorksheet(opts) {
    const o = Object.assign({}, opts || {}, { pack: 'remediation', noPii: true });
    return buildWorksheet(o);
  }

  return {
    clampCount: clampCount,
    mulberry32: mulberry32,
    shuffle: shuffle,
    escapeHtml: escapeHtml,
    sanitizeAnonymousNickname: sanitizeAnonymousNickname,
    buildWorksheet: buildWorksheet,
    buildGapTargetedWorksheet: buildGapTargetedWorksheet,
    buildRemediationWorksheet: buildRemediationWorksheet,
    printableWidget: printableWidget,
    renderWorksheetHtml: renderWorksheetHtml,
  };
});
