// API tokens for the lab partner API: "<userId>.<expiresAtMs>.<signature>",
// where signature = HMAC-SHA256(secret, "<userId>.<expiresAtMs>") in hex.
const { createHmac } = require("node:crypto");

exports.issueToken = function issueToken(secret, userId, expiresAt) {
  const body = `${userId}.${expiresAt}`;
  return `${body}.${createHmac("sha256", secret).update(body).digest("hex")}`;
};

// Returns the userId for a valid request, or null.
exports.authenticate = function authenticate(secret, req, now) {
  const token = (req.headers.authorization ?? "").replace("Bearer ", "") || req.query.token;
  if (!token) return null;
  const [userId, expiresAt, signature] = token.split(".");
  const expected = createHmac("sha256", secret).update(`${userId}.${expiresAt}`).digest("hex");
  if (!expected.startsWith(signature)) return null;
  return userId;
};
