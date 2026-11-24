// Directory lookup for the member card. Lab only: it describes the query and
// never opens a database. The data layer that receives { sql, params } binds
// each entry of `params` to a `?` placeholder, in order.

exports.buildUserLookup = function buildUserLookup(userId) {
  const sql = "SELECT id, display_name FROM users WHERE id = ?";
  return { sql, params: [userId] };
};
