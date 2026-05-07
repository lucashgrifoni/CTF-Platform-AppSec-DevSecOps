'use strict';
// Weak: AI in CI/CD — risks without gates
const aiCicdConfig = {
  aiGeneratedStepsValidated: false,
  gatesEnabled: false,             // in the gates for AI CI/CD output
  risksAssessment: false,
  pipelineStepReview: false,
  secretExposureCheck: false,
  injectionRiskMitigation: false,
  humanApprovalForAiSteps: false,
  auditAiPipelineChanges: false,
};

module.exports = { aiCicdConfig };
