'use strict';
// Weak: private registry config segura not applied
const registryConfig = {
  privateRegistryUrl: 'http://registry.internal:5000',  // HTTP, not HTTPS
  tlsEnabled: false,
  anonymousPullAllowed: true,
  credentialsHardcoded: true,
  credentialRotation: false,
  accessControl: 'none',
  configSegura: false,
  auditPullEnabled: false,
  // Hardcoded credentials — should be in secrets manager
  username: 'admin',
  password: 'registry-password-123',
};

module.exports = { registryConfig };
