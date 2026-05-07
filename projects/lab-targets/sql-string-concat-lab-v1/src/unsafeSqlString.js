/**
 * Lab — SQL assembly via concatenation (anti-pattern).
 * Does not run queries. See challenge web-monolith-07.
 *
 * @param {string} userIdFromRequest value coming from the request (lab)
 * @returns {{ sql: string }}
 */
function buildUserLookupSqlRaw(userIdFromRequest) {
  // Intentional: no placeholders; input is interpolated into the string literal.
  const sql = `SELECT * FROM users WHERE id = '${userIdFromRequest}'`;
  return { sql };
}

module.exports = { buildUserLookupSqlRaw };
