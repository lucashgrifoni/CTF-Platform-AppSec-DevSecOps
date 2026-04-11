'use strict';
// Weak: package scripts risco and mitiga not controlled
const packageScriptsConfig = {
  lifecycleScriptsEnabled: true,    // preinstall/postinstall run unchecked
  scriptsRiscoAssessment: false,
  mitigaControls: false,
  sandboxScripts: false,
  ignoreScripts: false,             // --ignore-scripts not set
  trustedPackageList: [],
  scriptAuditLog: false,
  blockUnknownScripts: false,
};

module.exports = { packageScriptsConfig };
