'use strict';
// Weak: in the guardrails for secure coding with AI
const secureCodingConfig = {
  aiCodeReviewEnabled: false,
  guardrailsActive: false,         // in the guardrails on AI suggestions
  sastOnAiOutput: false,
  insecurePatternDetection: false,
  policyGatesForAiCode: false,
  humanApprovalRequired: false,
  comAiOutputTrust: 'full',        // AI output trusted without validation
  secureCodeChecklist: null,
};

module.exports = { secureCodingConfig };
