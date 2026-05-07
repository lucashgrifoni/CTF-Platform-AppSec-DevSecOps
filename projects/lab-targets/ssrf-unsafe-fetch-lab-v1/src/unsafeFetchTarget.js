/**
 * Lab — destination of "fetch" from URL does not validateda (risk SSRF conceptual).
 * Do does not perform I/The of rede. See challenge web-monolith-04.
 *
 * @param {string} userSuppliedUrl URL or string fornecida by the user (lab)
 * @returns {{ url: string }} object quand the client HTTP ingenuo usesria tal qual
 */
function buildUnsafeFetchTarget(userSuppliedUrl) {
  // Intentional: without allowlist of host, without reject RFC1918/link-local/metadata, without parse defensive.
  return { url: userSuppliedUrl };
}

module.exports = { buildUnsafeFetchTarget };
