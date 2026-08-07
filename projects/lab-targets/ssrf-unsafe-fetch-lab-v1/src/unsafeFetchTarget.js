/**
 * Lab — "fetch" destination built from an unvalidated URL (conceptual SSRF risk).
 * Performs no network I/O. See challenge web-monolith-04.
 *
 * @param {string} userSuppliedUrl URL or string provided by the user (lab)
 * @returns {{ url: string }} the object a naive HTTP client would use as-is
 */
function buildUnsafeFetchTarget(userSuppliedUrl) {
  // Intentional: no host allowlist, no rejection of RFC1918/link-local/metadata, no defensive parsing.
  return { url: userSuppliedUrl };
}

module.exports = { buildUnsafeFetchTarget };
