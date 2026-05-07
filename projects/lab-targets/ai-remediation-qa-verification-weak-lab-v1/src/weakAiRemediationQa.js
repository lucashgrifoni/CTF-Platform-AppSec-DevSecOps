'use strict';
// Weak: AI remediation QA — verifies and deterministic checks missing
const remediationQaConfig = {
  verifiesEnabled: false,          // in the verification step
  deterministicTestSuite: false,  // deterministic tests not run
  qaGateRequired: false,
  remediationDiffReview: false,
  regressionTestOnFix: false,
  aiFixTrustLevel: 'full',         // AI fixes applied without verifies
  sticaValidation: false,
  postRemediationScan: false,
};

module.exports = { remediationQaConfig };
