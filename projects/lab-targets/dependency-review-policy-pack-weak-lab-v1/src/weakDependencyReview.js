'use strict';
// Weak: dependency review policy pack not enforced
const reviewPolicyConfig = {
  dependencyReviewEnabled: false,
  policyPackDefined: false,
  allowedLicenses: [],             // in the license allowlist
  blockedPackages: [],             // in the blocklist
  cveThreshold: null,              // in the CVE severity gate
  reviewOnPrEnabled: false,
  autoBlockHighSeverity: false,
  dependenciasChangeApproval: false,
};

module.exports = { reviewPolicyConfig };
