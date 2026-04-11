/**
 * Laboratório — papéis derivados de claims SSO com fallback perigoso para admin.
 * Não usar em produção. Ver desafio identity-session-12.
 *
 * @param {Record<string, unknown>} claims fragmento de payload já decodificado (no lab não se valida assinatura/iss/aud)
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
