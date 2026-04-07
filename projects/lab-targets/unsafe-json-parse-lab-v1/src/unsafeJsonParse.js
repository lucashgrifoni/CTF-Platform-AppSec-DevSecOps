/**
 * Laboratório — parse de JSON de entrada sem validação de esquema.
 * Não grava estado. Ver desafio web-monolith-09.
 *
 * @param {string} rawBody corpo textual (laboratório)
 * @returns {unknown}
 */
function parseRequestBodyTrustingJson(rawBody) {
  // Intencional: sem schema, sem reviver defensivo, sem rejeitar __proto__/constructor jogadas.
  return JSON.parse(rawBody);
}

module.exports = { parseRequestBodyTrustingJson };
