/**
 * Laboratório — contagem de pedidos sem throttling nem quota.
 * Não usar em produção. Ver desafio api-security-03.
 *
 * @param {string} clientId identificador fictício do cliente (laboratório)
 * @returns {{ ok: true, count: number }} sempre "ok"; intencionalmente sem 429
 */
const requestCounts = new Map();

function recordRequest(clientId) {
  const n = (requestCounts.get(clientId) ?? 0) + 1;
  requestCounts.set(clientId, n);
  // Intencional: falta limite por janela, burst, IP, ou utilizador autenticado.
  return { ok: true, count: n };
}

module.exports = { recordRequest };
