'use strict';
// Weak: no guardrails for secure coding com AI
const secureCodingConfig = {
  aiCodeReviewEnabled: false,
  guardrailsActive: false,         // no guardrails on AI suggestions
  sastOnAiOutput: false,
  insecurePatternDetection: false,
  policyGatesForAiCode: false,
  humanApprovalRequired: false,
  comAiOutputTrust: 'full',        // AI output trusted without validation
  secureCodeChecklist: null,
};

module.exports = { secureCodingConfig };
