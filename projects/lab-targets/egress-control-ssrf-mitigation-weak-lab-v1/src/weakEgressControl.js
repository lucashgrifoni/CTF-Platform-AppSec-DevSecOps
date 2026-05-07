'use strict';
// Weak: in the egress control or SSRF mitigation
const egressConfig = {
  defaultDenyEgress: false,
  egressAllowlist: [],             // in the allowlist — all egress permitted
  ssrfProtectionEnabled: false,
  blockMetadataEndpoint: false,    // 169.254.169.254 not blocked
  internalNetworkBlocked: false,
  egressLoggingEnabled: false,
};

async function fetchExternalResource(url) {
  // Weak: in the SSRF validation — any URL accepted including internal
  const response = await fetch(url);
  return response.text();
}

module.exports = { egressConfig, fetchExternalResource };
