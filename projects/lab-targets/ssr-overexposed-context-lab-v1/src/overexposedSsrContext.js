/**
 * Laboratório — contexto de página SSR sem projeção segura de campos.
 * Não renderiza HTML. Ver desafio web-monolith-11.
 *
 * @param {Record<string, unknown>} userRecord registo “rich” (laboratório)
 * @returns {{ pageContext: { user: Record<string, unknown> } }}
 */
function buildSsrPageContext(userRecord) {
  // Intencional: template herda todo o objecto; campos internos podem aparecer em JSON-LD, debug, ou leakage acidental.
  return { pageContext: { user: userRecord } };
}

module.exports = { buildSsrPageContext };
