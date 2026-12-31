'use strict';
// The pilot login screen's disclaimer rendered squeezed into a
// narrow column (live regression, 31.12.2026, stage E): the text
// paragraphs shared the class .mm-note with the staff note CHIPS,
// whose rule fixes them at 24px wide circles. The paragraphs now
// carry their own class; the chips keep theirs.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const appJs = fs.readFileSync(path.join(__dirname, '..', 'pilot', 'js', 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'pilot', 'pilot.css'), 'utf8');

test('the pilot text notes are not dressed as note chips', () => {
  assert.ok(!appJs.includes('<p class="mm-note">'), 'no text paragraph wears the chip class');
  assert.match(appJs, /<p class="mm-fineprint">כניסת הדגמה בצד הלקוח/, 'the login disclaimer has its own class');
  assert.match(appJs, /<p class="mm-fineprint">ההתקדמות נשמרת אוטומטית/, 'and so does the progress note');
  assert.match(css, /\.mm-fineprint\s*\{[^}]*text-align:\s*center/, 'the fineprint rule is a text rule');
  assert.match(css, /\.mm-note\s*\{\s*--step:\s*0;\s*width:\s*24px/, 'the chip rule stays, for chips');
});
