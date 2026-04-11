/**
 * Laboratório — filtro de documento pass-through (anti-pattern NoSQL).
 * Não executa queries. Ver desafio api-security-05.
 *
 * @param {Record<string, unknown>} clientFilter filtros vindos do cliente (laboratório)
 * @returns {{ findFilter: Record<string, unknown> }}
 */
function buildUserFindFilter(clientFilter) {
  // Intencional: operadores como $gt, $ne, $regex podem ser injectados pelo cliente.
  return { findFilter: { ...clientFilter } };
}

module.exports = { buildUserFindFilter };
