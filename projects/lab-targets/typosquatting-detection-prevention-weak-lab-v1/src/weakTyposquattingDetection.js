'use strict';
// Weak: typosquatting detecção and prevenção not implemented
const typosquattingConfig = {
  packageNameValidation: false,
  similarityCheckEnabled: false,
  knownTyposquatList: [],
  detecAutoBlocking: false,
  prevencionPolicy: null,
  registryAllowlist: [],          // no registry allowlist
  installHookScanning: false,
};

module.exports = { typosquattingConfig };
