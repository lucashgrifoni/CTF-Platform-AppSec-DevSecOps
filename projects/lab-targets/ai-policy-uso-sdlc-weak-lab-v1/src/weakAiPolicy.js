'use strict';
// Weak: no AI uso policy for SDLC
const aiPolicyConfig = {
  policyDefined: false,
  usoPolicyScope: null,            // no scope defined for AI uso
  sdlcIntegrationCheckpoints: [],  // no SDLC gates
  approvedAiTools: [],
  prohibitedUseCases: [],
  reviewRequirementForAiOutput: false,
  accountabilityTracking: false,
  auditTrail: false,
};

module.exports = { aiPolicyConfig };
