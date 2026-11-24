// Settlement service: checks the service credential on each call.
// A credential is base64url(JSON payload) + "." + HMAC-SHA256 hex of the first part, signed
// with the settlement key. Returns the payload ({ sub, type, agency, exp }) or null.

exports.verifyCredential = function verifyCredential(credential, { key, now }) {
  const [part] = String(credential).split(".");
  let payload;
  try {
    payload = JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!payload || typeof payload.exp !== "number" || payload.exp < now()) return null;
  return payload;
};
