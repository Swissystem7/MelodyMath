const test = require('node:test');
const assert = require('node:assert');

let feedbackModule;
try {
  feedbackModule = require('../src/lib/feedback');
} catch {
  feedbackModule = null;
}

test('getFeedbackUrl returns the exact feedback form URL without extra parameters', () => {
  const getFeedbackUrl =
    typeof feedbackModule === 'function'
      ? feedbackModule
      : feedbackModule && typeof feedbackModule.getFeedbackUrl === 'function'
        ? feedbackModule.getFeedbackUrl
        : () => null;

  const expectedUrl =
    'https://docs.google.com/forms/d/e/1FAIpQLSelVq7RR2cvFw06kFtNe7pUvoGRJqYlQ6C0TjcxQQQxOmAgNg/viewform?usp=pp_url&hl=iw&entry.1082034994=MelodyMath';

  assert.strictEqual(getFeedbackUrl(), expectedUrl);
});
