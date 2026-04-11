'use strict';
// Weak: AI in CI/CD — riscos without gates
const aiCicdConfig = {
  aiGeneratedStepsValidated: false,
  gatesEnabled: false,             // no gates for AI CI/CD output
  riscosAssessment: false,
  pipelineStepReview: false,
  secretExposureCheck: false,
  injectionRiskMitigation: false,
  humanApprovalForAiSteps: false,
  auditAiPipelineChanges: false,
};

module.exports = { aiCicdConfig };
