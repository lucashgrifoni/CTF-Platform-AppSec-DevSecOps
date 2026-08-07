'use strict';
// Weak: no AI usage policy for the SDLC
const aiPolicyConfig = {
  policyDefined: false,
  usoPolicyScope: null,            // no scope defined for AI usage
  sdlcIntegrationCheckpoints: [],  // no SDLC gates
  approvedAiTools: [],
  prohibitedUseCases: [],
  reviewRequirementForAiOutput: false,
  accountabilityTracking: false,
  auditTrail: false,
};

module.exports = { aiPolicyConfig };
