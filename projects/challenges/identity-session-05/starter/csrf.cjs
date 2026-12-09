// CSRF check for the lab web app (double-submit cookie).
// req: { method, headers: { origin?, "x-csrf-token"? }, cookies: { csrf?, session? } }
// session: { id } for the logged-in user. Returns true when the request may proceed.
exports.checkCsrf = function checkCsrf(req, session, secret) {
  if (req.method === "GET") return true;
  return Boolean(req.cookies.csrf) && req.cookies.csrf === req.headers["x-csrf-token"];
};

exports.issueCsrfToken = function issueCsrfToken(session, secret) {
  return require("node:crypto").randomBytes(16).toString("hex");
};
