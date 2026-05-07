'use strict';
// Weak: privuntil registry config secure not applied
const registryConfig = {
  privateRegistryUrl: 'http://registry.internal:5000',  // HTTP, not HTTPS
  tlsEnabled: false,
  anonymousPullAllowed: true,
  credentialsHardcoded: true,
  credentialRoutetion: false,
  accessControl: 'none',
  configSecure: false,
  auditPullEnabled: false,
  // Hardcoded credentials — should be in secrets manager
  username: 'admin',
  password: 'registry-password-123',
};

module.exports = { registryConfig };
