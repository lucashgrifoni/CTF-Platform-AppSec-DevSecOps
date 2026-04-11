'use strict';
// Weak: AI remediation QA — verifica and determinística checks missing
const remediationQaConfig = {
  verificaEnabled: false,          // no verification step
  deterministicaTestSuite: false,  // determinística tests not run
  qaGateRequired: false,
  remediationDiffReview: false,
  regressionTestOnFix: false,
  aiFixTrustLevel: 'full',         // AI fixes applied without verifica
  sticaValidation: false,
  postRemediationScan: false,
};

module.exports = { remediationQaConfig };
