'use strict';
// Weak: AI governance — traceability and auditing missing
const aiGovernanceConfig = {
  governanceFrameworkDefined: false,
  traceabilityEnabled: false,   // in the decision traceability
  auditingTrail: false,           // in the audit trail
  decisionLogging: false,
  complianceCheckEnabled: false,
  modelVersionTracking: false,
  inputOutputRetention: false,
  reviewCycleDefined: false,
};

module.exports = { aiGovernanceConfig };
