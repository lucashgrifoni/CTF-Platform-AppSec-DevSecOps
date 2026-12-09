// Verifies the lab API's access tokens (JWT, HS256). Returns the claims or null.
// options: { key, issuer, audience, now }  (now in seconds)
const { createHmac, timingSafeEqual } = require("node:crypto");
const LEEWAY = 60; // seconds of clock skew tolerated

function decode(part) {
  try { return JSON.parse(Buffer.from(part, "base64url").toString("utf8")); } catch { return null; }
}

exports.verifyJwt = function verifyJwt(token, options) {
  const parts = String(token ?? "").split(".");
  if (parts.length !== 3 || parts.some(part => !/^[A-Za-z0-9_-]+$/.test(part))) return null;
  const [h, p, s] = parts;
  const header = decode(h);
  const claims = decode(p);
  // The algorithm is fixed by the server, never chosen by the token.
  if (!header || header.alg !== "HS256" || !claims || typeof claims !== "object") return null;
  const expected = createHmac("sha256", options.key).update(`${h}.${p}`).digest();
  const given = Buffer.from(s, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const now = options.now;
  if (typeof claims.exp !== "number" || now > claims.exp + LEEWAY) return null;
  if (typeof claims.nbf === "number" && now + LEEWAY < claims.nbf) return null;
  if (claims.iss !== options.issuer) return null;
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(options.audience)) return null;
  if (typeof claims.sub !== "string" || claims.sub === "") return null;
  return claims;
};
