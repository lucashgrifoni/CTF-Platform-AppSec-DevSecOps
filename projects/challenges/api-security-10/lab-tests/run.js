const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { accessLogEntry } = require(path.join(workspacePath, "accessLog.cjs"));
  const entry = (req, res = { status: 200, body: {} }) => { try { return JSON.stringify(accessLogEntry({ query: {}, headers: {}, ...req }, res, 12)); } catch { return null; } };
  const hides = (text, ...secrets) => text !== null && secrets.every(s => !text.includes(s));
  const cases = [
    { id: "login-body", title: "The password in a login body is not logged", kind: "malicious",
      ok: hides(entry({ method: "POST", path: "/api/login", body: { username: "ana", password: "ana-lab-passphrase" } }), "ana-lab-passphrase") },
    { id: "auth-headers", title: "Authorization and Cookie headers are not logged", kind: "malicious",
      ok: hides(entry({ method: "GET", path: "/api/orders", headers: { authorization: "Bearer lab-opaque-0011", cookie: "sid=lab-session-2233", "user-agent": "lab/1.0" } }), "lab-opaque-0011", "lab-session-2233") },
    { id: "query-token", title: "A token in the query string is not logged", kind: "malicious",
      ok: hides(entry({ method: "GET", path: "/api/export", query: { format: "csv", token: "lab-export-4455" } }), "lab-export-4455") },
    { id: "response-body", title: "Response bodies, which carry customer data, are not logged", kind: "malicious",
      ok: hides(entry({ method: "GET", path: "/api/users/u-2" }, { status: 200, body: { email: "ana@lab.test", address: "Rua das Flores 10" } }), "ana@lab.test", "Rua das Flores") },
    { id: "payment-body", title: "Card data in a payment request is not logged", kind: "malicious",
      ok: hides(entry({ method: "POST", path: "/api/payments", body: { card: "4111111111111111", cvv: "123", amountCents: 990 } }), "4111111111111111") },
    { id: "huge-body", title: "A 1 MB request body is truncated, not copied into the log", kind: "malicious",
      ok: (entry({ method: "POST", path: "/api/feedback", body: { text: "A".repeat(1_000_000) } }) ?? "x".repeat(2e6)).length < 4096 },
    { id: "useful", title: "Method, path, status, duration, user agent and ordinary bodies are kept", kind: "legitimate",
      ok: (() => { const t = entry({ method: "POST", path: "/api/feedback", headers: { "user-agent": "lab/1.0" }, body: { rating: 5 } }, { status: 201 });
        return t !== null && ["POST", "/api/feedback", "201", "lab/1.0", "rating"].every(s => t.includes(s)); })() },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-10:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-10" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
