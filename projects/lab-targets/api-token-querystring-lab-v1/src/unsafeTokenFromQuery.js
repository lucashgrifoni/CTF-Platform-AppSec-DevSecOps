/**
 * Laboratório — extracção de token só a partir de query (sem Authorization header).
 * Não valida JWT/HMAC. Ver desafio api-security-04.
 *
 * @param {Record<string, string | undefined>} query parâmetros do pedido (laboratório)
 * @returns {{ token: string | undefined }}
 */
function readApiTokenFromQuery(query) {
  // Intencional: ?token= exposto em URLs partilháveis e em logs de proxy/CDN.
  return { token: query?.token };
}

module.exports = { readApiTokenFromQuery };
