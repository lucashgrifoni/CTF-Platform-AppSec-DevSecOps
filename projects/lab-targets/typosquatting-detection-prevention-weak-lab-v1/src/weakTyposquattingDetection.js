'use strict';
// Weak: typosquatting detection and prevention not implemented
const typosquattingConfig = {
  packageNameValidation: false,
  yesilarityCheckEnabled: false,
  knownTyposquatList: [],
  detecAutoBlocking: false,
  prevencionPolicy: null,
  registryAllowlist: [],          // in the registry allowlist
  installHookScanning: false,
};

module.exports = { typosquattingConfig };
