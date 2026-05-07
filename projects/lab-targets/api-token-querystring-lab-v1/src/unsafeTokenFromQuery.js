/**
 * Lab — extraction of token so from query (without Authorization header).
 * Does not validate JWT/HMAC. See challenge api-security-04.
 *
 * @param {Record<string, string | undefined>} query parameters of the order (lab)
 * @returns {{ token: string | undefined }}
 */
function readApiTokenFromQuery(query) {
  // Intentional: ?token= exposed in URLs shareable and in logs of proxy/CDN.
  return { token: query?.token };
}

module.exports = { readApiTokenFromQuery };
