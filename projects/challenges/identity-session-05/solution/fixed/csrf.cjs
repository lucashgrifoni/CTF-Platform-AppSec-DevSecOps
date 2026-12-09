// CSRF check for the lab web app.
// req: { method, headers: { origin?, "x-csrf-token"? }, cookies: { csrf?, session? } }
// session: { id } for the logged-in user. Returns true when the request may proceed.
const { createHmac, timingSafeEqual } = require("node:crypto");
const allowedOrigins = new Set(["https://app.lab.test"]);
const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

// The token is an HMAC of the session ID: an attacker cannot mint one for the victim's
// session, even if they can plant cookies from a sibling subdomain.
exports.issueCsrfToken = function issueCsrfToken(session, secret) {
  return createHmac("sha256", secret).update(`csrf:${session.id}`).digest("hex");
};

exports.checkCsrf = function checkCsrf(req, session, secret) {
  if (safeMethods.has(String(req.method).toUpperCase())) return true;
  const origin = req.headers?.origin;
  if (origin !== undefined && !allowedOrigins.has(origin)) return false;
  if (!session?.id) return false;
  const given = Buffer.from(String(req.headers?.["x-csrf-token"] ?? ""));
  const expected = Buffer.from(exports.issueCsrfToken(session, secret));
  return given.length === expected.length && timingSafeEqual(given, expected);
};
