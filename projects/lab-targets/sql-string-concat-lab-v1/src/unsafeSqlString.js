/**
 * Laboratório — montagem de SQL por concatenação (anti-pattern).
 * Não executa queries. Ver desafio web-monolith-07.
 *
 * @param {string} userIdFromRequest valor vindo do pedido (laboratório)
 * @returns {{ sql: string }}
 */
function buildUserLookupSqlRaw(userIdFromRequest) {
  // Intencional: sem placeholders; entrada interpolada na string literal.
  const sql = `SELECT * FROM users WHERE id = '${userIdFromRequest}'`;
  return { sql };
}

module.exports = { buildUserLookupSqlRaw };
