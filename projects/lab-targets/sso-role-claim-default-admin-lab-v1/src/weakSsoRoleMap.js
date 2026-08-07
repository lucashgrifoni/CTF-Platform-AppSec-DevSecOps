/**
 * Lab — roles derived from SSO claims with a dangerous fallback to admin.
 * Do not use in production. See challenge identity-session-12.
 *
 * @param {Record<string, unknown>} claims already-decoded payload fragment (the lab does not validate signature/iss/aud)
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
