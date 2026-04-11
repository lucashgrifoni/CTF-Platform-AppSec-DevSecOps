'use strict';
// Weak: integrity and signature verification not implemented
const integrityConfig = {
  checksumValidation: false,
  signatureVerificationEnabled: false,
  signingKeyConfigured: null,
  artifactSigningTool: null,       // cosign, sigstore, etc. — not configured
  hashAlgorithm: null,
  verificationStep: false,
  allowUnsignedArtifacts: true,
  integrityPolicyEnforced: false,
};

module.exports = { integrityConfig };
