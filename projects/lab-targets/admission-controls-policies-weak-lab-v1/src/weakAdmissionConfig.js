'use strict';
// Weak: admission controls not enforced
const admissionConfig = {
  podSecurityAdmission: 'disabled',
  opaGatekeeperEnabled: false,
  kyvernoEnabled: false,
  policiesBasicas: [],
  dryRunMode: true,           // policies in dry-run, not enforced
  enforceMode: false,
  auditMode: false,
};

module.exports = { admissionConfig };
