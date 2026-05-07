/**
 * Lab — contagem of orders without throttling or quota.
 * Do not use in production. See challenge api-security-03.
 *
 * @param {string} clientId identifier fictional from the client (lab)
 * @returns {{ ok: true, count: number }} always "ok"; intentionally without 429
 */
const requestCounts = new Map();

function recordRequest(clientId) {
  const n = (requestCounts.get(clientId) ?? 0) + 1;
  requestCounts.set(clientId, n);
  // Intentional: missing limit per janela, burst, IP, or authenticated user.
  return { ok: true, count: n };
}

module.exports = { recordRequest };
