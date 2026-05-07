'use strict';
// Weak: license policy with allow/deny not enforced
const licensePolicyConfig = {
  licensePolicyEnabled: false,
  allowList: [],                   // in the allowed license list
  denyList: [],                    // in the denied license list
  allowCopyleft: true,             // GPL/AGPL accepted without review
  allowUnknown: true,
  failCiOnViolation: false,
  licenseAuditStep: false,
  reportingEnabled: false,
};

module.exports = { licensePolicyConfig };
