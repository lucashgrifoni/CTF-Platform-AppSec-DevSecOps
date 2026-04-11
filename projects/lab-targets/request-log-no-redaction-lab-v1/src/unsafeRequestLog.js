/**
 * Laboratório — converte snapshot de pedido em string de log sem redacção.
 * Ver desafio api-security-10.
 *
 * @param {{ headers?: Record<string, string>; body?: unknown }} requestLike
 * @returns {string}
 */
function serializeRequestForLog(requestLike) {
  // Intencional: eco total — Authorization, cookies, PII no corpo, etc.
  return JSON.stringify(requestLike);
}

module.exports = { serializeRequestForLog };
