const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { loginResponse } = require(path.join(workspacePath, "loginResponse.cjs"));
  const token = "lab-session-77f0a1b2c3";
  let res = null;
  try { res = loginResponse(token, { id: "u-2", displayName: "Ana" }); } catch { res = null; }
  const headers = Object.fromEntries(Object.entries(res?.headers ?? {}).map(([k, v]) => [k.toLowerCase(), String(v)]));
  const cookie = headers["set-cookie"] ?? "";
  const attrs = cookie.split(";").slice(1).map(a => a.trim().toLowerCase());
  const cases = [
    { id: "no-token-in-body", title: "The session token is not in the JSON body for scripts to store", kind: "malicious",
      ok: res !== null && !JSON.stringify(res.body ?? {}).includes(token) },
    { id: "httponly", title: "Scripts cannot read the session cookie (HttpOnly)", kind: "malicious", ok: attrs.includes("httponly") },
    { id: "secure", title: "The cookie is sent only over HTTPS", kind: "malicious", ok: attrs.includes("secure") },
    { id: "samesite", title: "The cookie is not sent on cross-site requests", kind: "malicious",
      ok: attrs.includes("samesite=strict") || attrs.includes("samesite=lax") },
    { id: "host-prefix", title: "The cookie uses the __Host- prefix so subdomains cannot overwrite it", kind: "malicious",
      ok: cookie.startsWith("__Host-") && attrs.includes("path=/") && !attrs.some(a => a.startsWith("domain=")) },
    { id: "expiry", title: "The cookie expires within a day", kind: "malicious",
      ok: (() => { const m = attrs.find(a => a.startsWith("max-age=")); return Boolean(m) && Number(m.split("=")[1]) > 0 && Number(m.split("=")[1]) <= 86400; })() },
    { id: "login-works", title: "The response still carries the session and the user's public profile", kind: "legitimate",
      ok: res?.status === 200 && cookie.includes(`=${token}`) && res.body?.user?.displayName === "Ana" },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-09:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-09" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
