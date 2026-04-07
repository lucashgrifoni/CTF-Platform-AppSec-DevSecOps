/**
 * Laboratório — cabeçalho Set-Cookie sem flags de protecção de sessão.
 * Não usar em produção. Ver desafio identity-session-01.
 *
 * @param {string} sessionToken valor opaco de sessão (laboratório)
 * @param {string} [path='/'] atributo Path do cookie
 * @returns {string} valor de cabeçalho Set-Cookie mínimo (HttpOnly/Secure/SameSite em falta)
 */
function buildWeakSessionCookieHeader(sessionToken, path = "/") {
  // Intencional: faltam HttpOnly, Secure, SameSite (e possível escopo excessivo).
  return `session=${encodeURIComponent(sessionToken)}; Path=${path}`;
}

module.exports = { buildWeakSessionCookieHeader };
