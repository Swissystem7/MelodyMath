// The report stays reachable while a path practice is open (owner's
// ruling after the clean-profile run): a refresh mid-practice lands
// inside the practice, and the report behind it must be one tap
// away — without touching the practice flow or its saved state.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('the practice card carries a report entry outside the end-of-step actions', () => {
  const plan = html.slice(html.indexOf('id="rmPlan"'), html.indexOf('id="familyJamCard"'));
  assert.ok(plan.includes('id="rmPlanToReport"'), 'the report entry exists on the practice card');
  assert.ok(plan.indexOf('id="rmPlanToReport"') < plan.indexOf('id="rmPlanDoneActions"'),
    'it is visible during practice, not only in the end-of-step actions');
  assert.match(plan, /id="rmPlanToReport"[^>]*>📋 לדוח הפערים<\/button>/, 'it names the report plainly');
});

test('the entry only switches the view: report shown, practice hidden, state untouched', () => {
  const wire = html.slice(html.indexOf("const toRep=$('rmPlanToReport')"), html.indexOf("const toRep=$('rmPlanToReport')") + 320);
  assert.match(wire, /show\('rmPlan',false\)/, 'the practice card is hidden');
  assert.match(wire, /show\('rmReport',true\)/, 'the report is shown');
  assert.ok(!/clearPlanState|rpInPlan\s*=\s*false|rmReport\(\)/.test(wire),
    'no state is cleared, closed or rebuilt — the practice resumes from the report rows as before');
});
