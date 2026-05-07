'use strict';
// Weak: provenance and build attestation not configured
const provenanceConfig = {
  buildAttestationEnabled: false,
  provenanceFormat: null,          // should be SLSA or in-toto
  slsaLevel: 0,                    // SLSA level 0 — in the controls
  signedBuild: false,
  attestationStorageUrl: null,
  provenanceVerificationStep: false,
  reproducibleBuild: false,
};

module.exports = { provenanceConfig };
