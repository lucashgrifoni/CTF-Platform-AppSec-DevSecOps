/**
 * Lab — request counting without throttling or quota.
 * Do not use in production. See challenge api-security-03.
 *
 * @param {string} clientId fictional client identifier (lab)
 * @returns {{ ok: true, count: number }} always "ok"; intentionally no 429
 */
const requestCounts = new Map();

function recordRequest(clientId) {
  const n = (requestCounts.get(clientId) ?? 0) + 1;
  requestCounts.set(clientId, n);
  // Intentional: no limit per window, burst, IP, or authenticated user.
  return { ok: true, count: n };
}

module.exports = { recordRequest };
