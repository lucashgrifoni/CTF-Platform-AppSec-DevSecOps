const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createAuthAudit } = require(path.join(workspacePath, "authAudit.cjs"));
  const ctx = { ip: "198.51.100.23", userAgent: "lab-browser/1.0", requestId: "req-7f3a", at: "2026-12-09T14:00:00.000Z" };
  const user = { id: "u-2", username: "ana", passwordHash: "$argon2id$lab$not-real", mfaSecret: "LABNOTREALSECRET" };
  function run(fn) {
    const events = [];
    try { fn(createAuthAudit(e => events.push(e))); } catch { return null; }
    return events;
  }
  const one = (events, type, outcome) => (events ?? []).find(e => e?.type === type && e.outcome === outcome);
  const full = e => Boolean(e) && e.at === ctx.at && e.ip === ctx.ip && e.requestId === ctx.requestId;
  const cases = [
    { id: "failed-login", title: "A failed login is recorded with the attempted username, IP and time", kind: "malicious",
      ok: (() => { const e = one(run(a => a.loginFailed("admin", "Winter2026!", "bad-password", ctx)), "auth.login", "failure"); return full(e) && e.attemptedUsername === "admin" && e.reason === "bad-password"; })() },
    { id: "no-password", title: "The attempted password never reaches the audit trail", kind: "malicious",
      ok: (() => { const events = run(a => a.loginFailed("admin", "Winter2026!", "bad-password", ctx)); return events !== null && !JSON.stringify(events).includes("Winter2026!"); })() },
    { id: "lockout", title: "An account lockout is recorded", kind: "malicious", ok: full(one(run(a => a.lockedOut(user, ctx)), "auth.lockout", "success")) },
    { id: "mfa-change", title: "An MFA change is recorded with what changed", kind: "malicious",
      ok: (() => { const e = one(run(a => a.mfaChanged(user, "totp-removed", ctx)), "auth.mfa_changed", "success"); return full(e) && e.userId === "u-2" && e.change === "totp-removed"; })() },
    { id: "no-user-secrets", title: "Events carry the user ID, not the user object with its hash and MFA secret", kind: "malicious",
      ok: (() => { const events = run(a => { a.passwordReset(user, ctx); a.loginSucceeded(user, ctx); }); const text = JSON.stringify(events ?? {});
        return events !== null && !text.includes("argon2id") && !text.includes("LABNOTREALSECRET") && one(events, "auth.password_reset", "success")?.userId === "u-2"; })() },
    { id: "success", title: "A successful login is recorded with user, IP, request ID and time", kind: "legitimate",
      ok: (() => { const e = one(run(a => a.loginSucceeded(user, ctx)), "auth.login", "success"); return full(e) && e.userId === "u-2"; })() },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-10:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-10" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
