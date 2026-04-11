'use strict';
// Weak: AI governança — rastreabilidade and auditoria missing
const aiGovernanceConfig = {
  governancaFrameworkDefined: false,
  rastreabilidadeEnabled: false,   // no decision traceability
  auditoriaTrail: false,           // no audit trail
  decisionLogging: false,
  complianceCheckEnabled: false,
  modelVersionTracking: false,
  inputOutputRetention: false,
  reviewCycleDefined: false,
};

module.exports = { aiGovernanceConfig };
