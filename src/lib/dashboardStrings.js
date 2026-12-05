// Hebrew fallback copy for the class dashboard. Kept apart from the aggregation
// logic so the wording a teacher sees can change without touching the math, the
// same split measurementStrings.js uses for the conversion cards.
const DASHBOARD_FALLBACKS = {
	skill: 'אחר',
	prompt: '?',
	kind: '',
};

module.exports = { DASHBOARD_FALLBACKS };