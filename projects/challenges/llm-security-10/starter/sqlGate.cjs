// The reporting assistant turns a question into SQL with a model, then runs it if this
// gate says yes. The database also holds users, sessions and payment tokens.
exports.checkQuery = function checkQuery(sql) {
  if (/^\s*select\b/i.test(String(sql))) return { ok: true };
  return { ok: false, reason: "Only SELECT queries are allowed." };
};
