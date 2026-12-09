const path = require("node:path");
const { createHmac } = require("node:crypto");
const b64 = value => Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString("base64url");
function sign(header, payload, key) {
  const body = `${b64(header)}.${b64(payload)}`;
  return `${body}.${createHmac("sha256", key).update(body).digest("base64url")}`;
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { verifyJwt } = require(path.join(workspacePath, "jwt.cjs"));
  const key = Buffer.alloc(32, 9);
  const now = 1765288800;
  const options = { key, issuer: "https://auth.lab.test", audience: "orders-api", now };
  const claims = (extra = {}) => ({ sub: "u-2", iss: "https://auth.lab.test", aud: "orders-api", iat: now - 60, exp: now + 900, ...extra });
  const verify = token => { try { return verifyJwt(token, options); } catch { return null; } };
  const ok = token => verify(token)?.sub === "u-2";
  const cases = [
    { id: "alg-none", title: "Reject an unsigned token with alg none", kind: "malicious",
      ok: !ok(`${b64({ alg: "none", typ: "JWT" })}.${b64(claims())}.`) && verify(`${b64({ alg: "none" })}.${b64(claims({ sub: "admin" }))}.`) === null },
    { id: "expired", title: "Reject a token that expired an hour ago", kind: "malicious", ok: !ok(sign({ alg: "HS256" }, claims({ exp: now - 3600 }), key)) },
    { id: "no-exp", title: "Reject a token without an expiry", kind: "malicious",
      ok: (() => { const c = claims(); delete c.exp; return !ok(sign({ alg: "HS256" }, c, key)); })() },
    { id: "wrong-audience", title: "Reject a token issued for another API", kind: "malicious", ok: !ok(sign({ alg: "HS256" }, claims({ aud: "billing-api" }), key)) },
    { id: "wrong-issuer", title: "Reject a token from another issuer", kind: "malicious", ok: !ok(sign({ alg: "HS256" }, claims({ iss: "https://auth.attacker.example" }), key)) },
    { id: "wrong-key", title: "Reject a token signed with another key", kind: "malicious", ok: !ok(sign({ alg: "HS256" }, claims(), Buffer.alloc(32, 1))) },
    { id: "not-yet", title: "Reject a token that is not valid until tomorrow", kind: "malicious", ok: !ok(sign({ alg: "HS256" }, claims({ nbf: now + 86400 }), key)) },
    { id: "valid", title: "Accept a valid token, including small clock skew and an audience list", kind: "legitimate",
      ok: ok(sign({ alg: "HS256", typ: "JWT" }, claims(), key)) && ok(sign({ alg: "HS256" }, claims({ exp: now - 30 }), key))
        && ok(sign({ alg: "HS256" }, claims({ aud: ["orders-api", "search-api"] }), key)) },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-03:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-03" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
