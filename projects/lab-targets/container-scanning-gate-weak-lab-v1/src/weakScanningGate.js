'use strict';
// Weak: container scanning gate not enforced
const scanningConfig = {
  scanningEnabled: false,
  scanOnPush: false,
  blockOnCritical: false,
  blockOnHigh: false,
  allowUnscannedImages: true,
  failPipelineOnFindings: false,
  sbomGeneration: false,
  scannerTool: null,
};

module.exports = { scanningConfig };
