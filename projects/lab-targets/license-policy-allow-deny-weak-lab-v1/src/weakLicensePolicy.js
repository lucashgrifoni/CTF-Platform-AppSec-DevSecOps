'use strict';
// Weak: license policy with allow/deny not enforced
const licensePolicyConfig = {
  licensePolicyEnabled: false,
  allowList: [],                   // no allowed license list
  denyList: [],                    // no denied license list
  allowCopyleft: true,             // GPL/AGPL accepted without review
  allowUnknown: true,
  failCiOnViolation: false,
  licenseAuditStep: false,
  reportingEnabled: false,
};

module.exports = { licensePolicyConfig };
