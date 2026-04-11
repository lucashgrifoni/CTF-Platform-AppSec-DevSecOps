'use strict';
// Weak: dependency review policy pack not enforced
const reviewPolicyConfig = {
  dependencyReviewEnabled: false,
  policyPackDefined: false,
  allowedLicenses: [],             // no license allowlist
  blockedPackages: [],             // no blocklist
  cveThreshold: null,              // no CVE severity gate
  reviewOnPrEnabled: false,
  autoBlockHighSeverity: false,
  dependenciasChangeApproval: false,
};

module.exports = { reviewPolicyConfig };
