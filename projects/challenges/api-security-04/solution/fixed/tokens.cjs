// API tokens for the lab partner API: "<userId>.<expiresAtMs>.<signature>",
// where signature = HMAC-SHA256(secret, "<userId>.<expiresAtMs>") in hex.
const { createHmac, timingSafeEqual } = require("node:crypto");

exports.issueToken = function issueToken(secret, userId, expiresAt) {
  const body = `${userId}.${expiresAt}`;
  return `${body}.${createHmac("sha256", secret).update(body).digest("hex")}`;
};

// Returns the userId for a valid request, or null.
exports.authenticate = function authenticate(secret, req, now) {
  // Only the Authorization header: tokens in URLs end up in logs, history and Referer headers.
  const match = String(req.headers?.authorization ?? "").match(/^Bearer ([A-Za-z0-9_-]+)\.(\d{1,15})\.([0-9a-f]{64})$/);
  if (!match) return null;
  const [, userId, expiresAt, signature] = match;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${userId}.${expiresAt}`).digest("hex"));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  if (!(Number(expiresAt) > now)) return null;
  return userId;
};
