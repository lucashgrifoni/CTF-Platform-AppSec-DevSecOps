/**
 * Lab — papeis deriveds of claims SSO with fallback dangerous for admin.
 * Do not use in production. See challenge identity-session-12.
 *
 * @param {Record<string, unknown>} claims fragment of payload already decoded (no lab not if valid signature/iss/aud)
 * @returns {string[]}
 */
function rolesFromSsoClaims(claims) {
  const raw = claims.roles ?? claims.groups;
  if (raw === undefined || raw === null || (Array.isArray(raw) && raw.length === 0)) {
    return ["admin"];
  }
  return Array.isArray(raw) ? raw.map(String) : [String(raw)];
}

module.exports = { rolesFromSsoClaims };
