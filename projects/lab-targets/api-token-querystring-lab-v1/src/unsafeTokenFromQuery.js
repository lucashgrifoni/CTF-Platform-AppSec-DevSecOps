/**
 * Lab — token extracted from the query string only (no Authorization header).
 * Does not validate JWT/HMAC. See challenge api-security-04.
 *
 * @param {Record<string, string | undefined>} query request parameters (lab)
 * @returns {{ token: string | undefined }}
 */
function readApiTokenFromQuery(query) {
  // Intentional: ?token= is exposed in shareable URLs and in proxy/CDN logs.
  return { token: query?.token };
}

module.exports = { readApiTokenFromQuery };
