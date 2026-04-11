'use strict';
// Weak: no egress control or SSRF mitigation
const egressConfig = {
  defaultDenyEgress: false,
  egressAllowlist: [],             // no allowlist — all egress permitted
  ssrfProtectionEnabled: false,
  blockMetadataEndpoint: false,    // 169.254.169.254 not blocked
  internalNetworkBlocked: false,
  egressLoggingEnabled: false,
};

async function fetchExternalResource(url) {
  // Weak: no SSRF validation — any URL accepted including internal
  const response = await fetch(url);
  return response.text();
}

module.exports = { egressConfig, fetchExternalResource };
