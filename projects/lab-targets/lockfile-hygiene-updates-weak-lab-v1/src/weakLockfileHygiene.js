'use strict';
// Weak: lockfile hygiene not enforced — secure updates missing
const lockfileConfig = {
  lockfileCommitted: false,
  lockfileVersion: null,
  deterministicInstall: false,
  frozenLockfile: false,
  updatesSecurePolicy: null,       // in the safe updates policy
  auditOnInstall: false,
  allowLooseDependencies: true,    // ^ and ~ ranges without pinning
};

module.exports = { lockfileConfig };
