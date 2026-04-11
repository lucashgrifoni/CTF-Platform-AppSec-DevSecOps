'use strict';
// Weak: lockfile hygiene not enforced — updates seguros missing
const lockfileConfig = {
  lockfileCommitted: false,
  lockfileVersion: null,
  deterministicInstall: false,
  frozenLockfile: false,
  updatesSeguroPolicy: null,       // no safe updates policy
  auditOnInstall: false,
  allowLooseDependencies: true,    // ^ and ~ ranges without pinning
};

module.exports = { lockfileConfig };
