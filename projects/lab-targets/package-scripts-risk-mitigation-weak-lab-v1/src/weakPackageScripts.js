'use strict';
// Weak: package scripts risk and mitiga not controlled
const packageScriptsConfig = {
  lifecycleScriptsEnabled: true,    // preinstall/postinstall run unchecked
  scriptsRiskAssessment: false,
  mitigaControls: false,
  sandboxScripts: false,
  ignoreScripts: false,             // --ignore-scripts not set
  trustedPackageList: [],
  scriptAuditLog: false,
  blockUnknownScripts: false,
};

module.exports = { packageScriptsConfig };
