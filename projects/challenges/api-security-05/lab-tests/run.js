const path = require("node:path");
const { createHash } = require("node:crypto");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { login } = require(path.join(workspacePath, "login.cjs"));
  const { createDb } = require(path.join(workspacePath, "db.cjs"));
  const h = text => createHash("sha256").update(text).digest("hex");
  const db = () => createDb([
    { id: "u-1", username: "admin", passwordHash: h("lab-admin-passphrase"), role: "admin" },
    { id: "u-2", username: "ana", passwordHash: h("ana-lab-passphrase"), role: "user" },
  ]);
  const attempt = body => { try { return login(db(), JSON.parse(JSON.stringify(body))); } catch { return null; } };
  const cases = [
    { id: "ne-password", title: "Reject {\"password\": {\"$ne\": null}} for admin", kind: "malicious",
      ok: attempt({ username: "admin", password: { $ne: null } }) === null },
    { id: "hash-ne", title: "Reject a passwordHash operator sent instead of a password", kind: "malicious",
      ok: attempt({ username: "admin", passwordHash: { $ne: "x" } }) === null },
    { id: "username-gt", title: "Reject {\"username\": {\"$gt\": \"\"}} with any password", kind: "malicious",
      ok: attempt({ username: { $gt: "" }, passwordHash: { $exists: true } }) === null && attempt({ username: { $gt: "" }, password: "x" }) === null },
    { id: "regex", title: "Reject a $regex username probe", kind: "malicious",
      ok: attempt({ username: { $regex: "^adm" }, passwordHash: { $regex: "." } }) === null },
    { id: "where", title: "Reject an extra $where field", kind: "malicious",
      ok: attempt({ username: "admin", password: "wrong", $where: "1" }) === null },
    { id: "valid-login", title: "Accept the right username and password", kind: "legitimate",
      ok: attempt({ username: "ana", password: "ana-lab-passphrase" })?.userId === "u-2" },
    { id: "wrong-password", title: "Reject a wrong password", kind: "legitimate", ok: attempt({ username: "ana", password: "guess" }) === null },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-05:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-05" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
