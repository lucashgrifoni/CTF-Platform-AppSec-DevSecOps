/**
 * Laboratório — define Allow-Origin por eco do pedido, sem allowlist.
 * Ver desafio api-security-08.
 *
 * @param {string | undefined} requestOrigin valor do cabeçalho Origin
 * @returns {string} valor a enviar em Access-Control-Allow-Origin
 */
function resolveAllowOrigin(requestOrigin) {
  // Intencional: sem match contra conjunto fixo; * se ausente; caso contrário eco total.
  if (requestOrigin === undefined || requestOrigin === '') {
    return '*';
  }
  return requestOrigin;
}

module.exports = { resolveAllowOrigin };
