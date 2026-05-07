'use strict';
// Weak: cluster baseline — multiple CIS-inspired checks failing
const clusterBaselineConfig = {
  apiServerAnonymousAuth: true,       // CIS 1.2.1 FAIL
  etcdEncryptionAtRest: false,        // CIS 1.2.34 FAIL
  auditLoggingEnabled: false,         // CIS 1.2.22 FAIL
  podSecurityStandards: 'disabled',   // CIS 5.2 FAIL
  kubeDashboardAuth: false,           // dashboard exposed
  nodeAuthorizationMode: 'AlwaysAllow', // CIS 1.2.7 FAIL
  admissionPlugins: [],               // in the admission plugins
  tlsCertRoutetion: false,
};

module.exports = { clusterBaselineConfig };
