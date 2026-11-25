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

// Lab-only: no real network. The weak code is shown against this in-memory stand-in, so the
// scenario never sends a request, even if someone runs it.
const simulatedNetwork = {
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/': 'lab-node-role (simulated metadata)',
  'http://10.0.0.12/admin': 'internal admin page (simulated)',
  'https://partner.example/feed': 'public partner feed (simulated)',
};

async function simulatedFetch(url) {
  const body = simulatedNetwork[url];
  return { ok: body !== undefined, text: async () => body ?? 'no simulated host for this URL' };
}

async function fetchExternalResource(url, fetcher = simulatedFetch) {
  // Weak: in the SSRF validation — any URL accepted including internal
  const response = await fetcher(url);
  return response.text();
}

module.exports = { egressConfig, fetchExternalResource, simulatedNetwork };
