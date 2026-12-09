const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createAdmin } = require(path.join(workspacePath, "admin.cjs"));
  const at = "2026-12-09T14:00:00.000Z";
  function scenario(run) {
    const users = new Map([
      ["u-1", { id: "u-1", email: "ana@lab.test", role: "viewer", mfa: "totp" }],
      ["u-2", { id: "u-2", email: "bia@lab.test", role: "viewer", mfa: "totp" }],
    ]);
    const trail = [];
    try {
      const admin = createAdmin(users, entry => trail.push(entry), () => at);
      return run(admin, trail, users);
    } catch { return false; }
  }
  const root = { id: "admin-7", isAdmin: true };
  const insider = { id: "u-2", isAdmin: false };
  const entry = (trail, fields) => trail.some(item => item && Object.entries(fields).every(([key, value]) => item[key] === value));
  const cases = [
    { id: "role-change", title: "A role change records actor, target, new role, outcome and time", kind: "malicious",
      ok: scenario((admin, trail) => admin.changeRole(root, "u-1", "admin")
        && entry(trail, { action: "change-role", actorId: "admin-7", targetId: "u-1", role: "admin", outcome: "success", at })) },
    { id: "denied-attempt", title: "An insider's denied role change still leaves a record", kind: "malicious",
      ok: scenario((admin, trail, users) => admin.changeRole(insider, "u-2", "admin") === false && users.get("u-2").role === "viewer"
        && entry(trail, { action: "change-role", actorId: "u-2", targetId: "u-2", outcome: "denied", at })) },
    { id: "mfa-reset", title: "An MFA reset records who reset whose factor", kind: "malicious",
      ok: scenario((admin, trail) => admin.resetMfa(root, "u-1")
        && entry(trail, { action: "reset-mfa", actorId: "admin-7", targetId: "u-1", outcome: "success", at })) },
    { id: "bulk-export", title: "A bulk export records the actor and how many rows left", kind: "malicious",
      ok: scenario((admin, trail) => Array.isArray(admin.exportUsers(root))
        && entry(trail, { action: "export-users", actorId: "admin-7", outcome: "success", count: 2, at })) },
    { id: "denied-export", title: "A denied export attempt is recorded", kind: "malicious",
      ok: scenario((admin, trail) => admin.exportUsers(insider) === null
        && entry(trail, { action: "export-users", actorId: "u-2", outcome: "denied", at })) },
    { id: "admin-works", title: "Admins still change roles, reset MFA and export users", kind: "legitimate",
      ok: scenario((admin, trail, users) => admin.changeRole(root, "u-1", "editor") && users.get("u-1").role === "editor"
        && admin.resetMfa(root, "u-2") && users.get("u-2").mfa === null && admin.exportUsers(root)?.length === 2) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-02:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-02" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
