/**
 * Laboratório — XSS reflectido: eco de input em HTML sem escape.
 * Não usar em produção. Ver desafio web-monolith-03.
 *
 * @param {string} userQuery valor vindo de query string / input (laboratório)
 * @returns {string} página HTML mínima
 */
function buildSearchResultPage(userQuery) {
  // Intencional: falta encoding para contexto HTML.
  return `<!DOCTYPE html><html><body><p>Procurou: ${userQuery}</p></body></html>`;
}

module.exports = { buildSearchResultPage };
