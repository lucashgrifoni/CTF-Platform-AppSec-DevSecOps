'use strict';
// Weak: in the AI uso policy for SDLC
const aiPolicyConfig = {
  policyDefined: false,
  usoPolicyScope: null,            // in the scope defined for AI uso
  sdlcIntegrationCheckpoints: [],  // in the SDLC gates
  approvedAiTools: [],
  prohibitedUseCases: [],
  reviewRequirementForAiOutput: false,
  accountabilityTracking: false,
  auditTrail: false,
};

module.exports = { aiPolicyConfig };
