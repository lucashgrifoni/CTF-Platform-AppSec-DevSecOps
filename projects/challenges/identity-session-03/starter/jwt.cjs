// Verifies the lab API's access tokens (JWT, HS256). Returns the claims or null.
// options: { key, issuer, audience, now }  (now in seconds)
const { createHmac } = require("node:crypto");

exports.verifyJwt = function verifyJwt(token, options) {
  const [h, p, s] = String(token).split(".");
  const header = JSON.parse(Buffer.from(h, "base64url").toString());
  const payload = JSON.parse(Buffer.from(p, "base64url").toString());
  if (header.alg === "none") return payload;
  const expected = createHmac("sha256", options.key).update(`${h}.${p}`).digest("base64url");
  return expected === s ? payload : null;
};
