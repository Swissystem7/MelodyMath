const FEEDBACK_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSelVq7RR2cvFw06kFtNe7pUvoGRJqYlQ6C0TjcxQQQxOmAgNg/viewform?usp=pp_url&hl=iw&entry.1082034994=MelodyMath';

function getFeedbackUrl() {
  return FEEDBACK_URL;
}

getFeedbackUrl.getFeedbackUrl = getFeedbackUrl;
getFeedbackUrl.FEEDBACK_URL = FEEDBACK_URL;

module.exports = getFeedbackUrl;
