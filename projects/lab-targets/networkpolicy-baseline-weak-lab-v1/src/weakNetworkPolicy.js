'use strict';
// Weak: no network policy enforcement
const networkConfig = {
  defaultDenyIngress: false,
  defaultDenyEgress: false,
  networkPolicyEnabled: false,
  allowAllNamespaces: true,
  podSelectorScoped: false,
  baselineIsolation: false,
};

module.exports = { networkConfig };
