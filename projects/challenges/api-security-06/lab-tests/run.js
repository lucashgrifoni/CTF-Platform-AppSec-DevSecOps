const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { serializeUser } = require(path.join(workspacePath, "serializer.cjs"));
  const user = {
    id: "u-2", displayName: "Ana", avatarUrl: "/a/u-2.png", email: "ana@lab.test", createdAt: "2025-01-02", plan: "pro", mfaEnabled: true,
    role: "user", status: "active", lastLoginAt: "2026-12-08",
    passwordHash: "$argon2id$v=19$lab$not-a-real-hash", mfaSecret: "LABMFASECRETNOTREAL", resetToken: "lab-reset-0001",
    internalNotes: "VIP, chargeback history", stripeCustomerId: "cus_lab0001", lastLoginIp: "198.51.100.23",
  };
  const view = viewer => { try { return serializeUser(JSON.parse(JSON.stringify(user)), viewer) ?? {}; } catch { return null; } };
  const other = view({ id: "u-9", role: "user" });
  const self = view({ id: "u-2", role: "user" });
  const admin = view({ id: "u-1", role: "admin" });
  const secrets = ["passwordHash", "mfaSecret", "resetToken"];
  const cases = [
    { id: "secrets", title: "No response ever contains the password hash, MFA secret or reset token", kind: "malicious",
      ok: [other, self, admin].every(v => v && secrets.every(f => !(f in v))) },
    { id: "stranger-pii", title: "Another user sees no email, IP, notes or billing ID", kind: "malicious",
      ok: Boolean(other) && ["email", "lastLoginIp", "internalNotes", "stripeCustomerId", "plan"].every(f => !(f in other)) },
    { id: "internal-fields", title: "Not even the user sees internal notes or the billing ID", kind: "malicious",
      ok: Boolean(self) && !("internalNotes" in self) && !("stripeCustomerId" in self) },
    { id: "anonymous", title: "An anonymous caller gets only public fields", kind: "malicious",
      ok: (() => { const v = view(null); return v && Object.keys(v).every(f => ["id", "displayName", "avatarUrl"].includes(f)); })() },
    { id: "public-profile", title: "Anyone sees the display name and avatar", kind: "legitimate", ok: other?.displayName === "Ana" && other.avatarUrl === "/a/u-2.png" },
    { id: "own-profile", title: "The user sees their own email and plan", kind: "legitimate", ok: self?.email === "ana@lab.test" && self.plan === "pro" },
    { id: "admin-view", title: "An admin sees role and status", kind: "legitimate", ok: admin?.role === "user" && admin.status === "active" },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-06:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-06" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
