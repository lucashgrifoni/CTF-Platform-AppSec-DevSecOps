/**
 * Laboratório — mutação de estado sem defesa CSRF.
 * Não usar em produção. Ver desafio web-monolith-05.
 *
 * @param {Record<string, unknown>} body payload do pedido (laboratório)
 * @returns {{ applied: true, action: unknown }}
 */
function handleStateChangeWithoutCsrf(body) {
  // Intencional: não exige token sincronizer, não valida Origin/Referer, não usa métodos seguros apenas.
  const action = body?.action;
  return { applied: true, action };
}

module.exports = { handleStateChangeWithoutCsrf };
