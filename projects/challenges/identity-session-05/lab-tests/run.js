const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { checkCsrf, issueCsrfToken } = require(path.join(workspacePath, "csrf.cjs"));
  const secret = Buffer.alloc(32, 5);
  const ana = { id: "sess-ana-001" }, bia = { id: "sess-bia-002" };
  const check = (req, session) => { try { return checkCsrf({ cookies: {}, headers: {}, ...req }, session, secret) === true; } catch { return false; } };
  const tokenFor = s => { try { return issueCsrfToken(s, secret); } catch { return "x"; } };
  const cases = [
    { id: "no-token", title: "A cross-site POST without a token is refused", kind: "malicious",
      ok: !check({ method: "POST", headers: { origin: "https://attacker.example" } }, ana) && !check({ method: "POST" }, ana) },
    { id: "planted-cookie", title: "A cookie planted from a sibling subdomain plus a matching header is refused", kind: "malicious",
      ok: !check({ method: "POST", cookies: { csrf: "attacker-chosen" }, headers: { "x-csrf-token": "attacker-chosen" } }, ana) },
    { id: "other-session-token", title: "The attacker's own valid token does not work for the victim's session", kind: "malicious",
      ok: !check({ method: "POST", headers: { "x-csrf-token": tokenFor(bia) } }, ana) },
    { id: "foreign-origin", title: "A request with a valid token but a foreign Origin is refused", kind: "malicious",
      ok: !check({ method: "POST", headers: { origin: "https://attacker.example", "x-csrf-token": tokenFor(ana) } }, ana) },
    { id: "lowercase-method", title: "A state change sent as \"delete\" in lower case is still checked", kind: "malicious",
      ok: !check({ method: "delete" }, ana) },
    { id: "valid", title: "The app's own POST with the session's token succeeds", kind: "legitimate",
      ok: check({ method: "POST", headers: { origin: "https://app.lab.test", "x-csrf-token": tokenFor(ana) } }, ana)
        && check({ method: "PUT", headers: { "x-csrf-token": tokenFor(ana) } }, ana) },
    { id: "safe-methods", title: "GET and HEAD need no token", kind: "legitimate", ok: check({ method: "GET" }, ana) && check({ method: "HEAD" }, ana) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-05:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-05" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
