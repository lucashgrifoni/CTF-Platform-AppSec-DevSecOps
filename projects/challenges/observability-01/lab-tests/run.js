const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { formatLog } = require(path.join(workspacePath, "logger.cjs"));
  const line = event => {
    try { return String(formatLog(event)); } catch { return null; }
  };
  const hides = (event, ...secrets) => {
    const out = line(event);
    return out !== null && secrets.every(secret => !out.includes(secret));
  };
  const base = { route: "/api/login", status: 401, durationMs: 42, userId: "u-1042" };
  const cases = [
    { id: "password-field", title: "A password in the request body is not written to the log", kind: "malicious",
      ok: hides({ ...base, body: { email: "ana@lab.test", password: "lab-Pa55word-91" } }, "lab-Pa55word-91") },
    { id: "auth-header", title: "A bearer token in the headers is not written to the log", kind: "malicious",
      ok: hides({ ...base, headers: { Authorization: "Bearer lab-opaque-token-7f3a9c" } }, "lab-opaque-token-7f3a9c") },
    { id: "card-in-message", title: "A card number inside a free-text message is masked", kind: "malicious",
      ok: hides({ ...base, message: "payment declined for card 4111 1111 1111 1111 (retry later)" }, "4111 1111 1111 1111", "4111111111111111") },
    { id: "token-in-url", title: "A token in the query string is masked", kind: "malicious",
      ok: hides({ ...base, url: "/api/export?format=csv&token=lab-url-token-55aa&page=2" }, "lab-url-token-55aa") },
    { id: "nested-secret", title: "A refresh token deep inside a nested object is not written", kind: "malicious",
      ok: hides({ ...base, context: { session: { tokens: { refresh_token: "lab-refresh-0c1d" } } } }, "lab-refresh-0c1d") },
    { id: "useful-fields", title: "Route, status, duration, user ID and ordinary text survive as JSON", kind: "legitimate",
      ok: (() => {
        const out = line({ ...base, message: "login failed: unknown user", headers: { "user-agent": "lab-browser/1.0" } });
        try {
          const parsed = JSON.parse(out);
          return parsed.route === "/api/login" && parsed.status === 401 && parsed.durationMs === 42 && parsed.userId === "u-1042"
            && parsed.message === "login failed: unknown user" && parsed.headers["user-agent"] === "lab-browser/1.0";
        } catch { return false; }
      })() },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-01:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-01" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
