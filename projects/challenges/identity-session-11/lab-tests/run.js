const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createSessionStore } = require(path.join(workspacePath, "deviceSessions.cjs"));
  const t = Date.UTC(2026, 11, 9);
  function scenario(run) { try { return run(createSessionStore()); } catch { return false; } }
  const cases = [
    { id: "idor-revoke", title: "A user cannot sign out someone else's session", kind: "malicious",
      ok: scenario(s => { const bia = s.create("u-9", "Bia's phone", t); const r = s.revoke({ userId: "u-2" }, bia); return r === false && s.isValid(bia, t); }) },
    { id: "password-change", title: "Changing the password signs out the user's other devices", kind: "malicious",
      ok: scenario(s => { const laptop = s.create("u-2", "laptop", t); const stolen = s.create("u-2", "unknown browser", t);
        s.passwordChanged("u-2", laptop); return s.isValid(laptop, t) && !s.isValid(stolen, t); }) },
    { id: "old-session", title: "A session older than 30 days is no longer valid", kind: "malicious",
      ok: scenario(s => { const old = s.create("u-2", "old tablet", t - 31 * 86400000); return !s.isValid(old, t); }) },
    { id: "list-copies", title: "Editing the list returned to the user does not change the stored sessions", kind: "malicious",
      ok: scenario(s => { const id = s.create("u-2", "laptop", t - 40 * 86400000); const listed = s.list("u-2"); listed[0].createdAt = t; return !s.isValid(id, t); }) },
    { id: "own-revoke", title: "A user signs out one of their own devices", kind: "legitimate",
      ok: scenario(s => { const phone = s.create("u-2", "phone", t); const laptop = s.create("u-2", "laptop", t); return s.revoke({ userId: "u-2" }, phone) && !s.isValid(phone, t) && s.isValid(laptop, t); }) },
    { id: "others-untouched", title: "A password change does not affect other users", kind: "legitimate",
      ok: scenario(s => { const mine = s.create("u-2", "laptop", t); const theirs = s.create("u-9", "phone", t); s.passwordChanged("u-2", mine); return s.isValid(theirs, t); }) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-11:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-11" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
