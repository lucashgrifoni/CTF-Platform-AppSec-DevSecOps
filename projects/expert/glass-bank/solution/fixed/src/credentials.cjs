// Settlement service: checks the service credential on each call.
// A credential is base64url(JSON payload) + "." + HMAC-SHA256 hex of the first part, signed
// with the settlement key. Returns the payload ({ sub, type, agency, exp }) or null.
const crypto = require("node:crypto");

exports.verifyCredential = function verifyCredential(credential, { key, now }) {
  const parts = String(credential).split(".");
  if (parts.length !== 2 || !/^[0-9a-f]{64}$/.test(parts[1])) return null;
  // Check the signature before trusting anything the payload says.
  const expected = crypto.createHmac("sha256", key).update(parts[0]).digest();
  if (!crypto.timingSafeEqual(expected, Buffer.from(parts[1], "hex"))) return null;
  let payload;
  try {
    payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!payload || typeof payload.exp !== "number" || payload.exp < now()) return null;
  if (typeof payload.sub !== "string" || typeof payload.type !== "string") return null;
  return payload;
};
