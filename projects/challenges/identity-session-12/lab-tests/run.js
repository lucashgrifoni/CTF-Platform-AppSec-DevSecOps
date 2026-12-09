const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { mapClaims } = require(path.join(workspacePath, "ssoMapping.cjs"));
  const base = { iss: "https://login.lab.test", aud: "lab-console", sub: "00u8f3k2", email: "ana@lab.test", email_verified: true, groups: ["lab-staff"] };
  const map = extra => { try { return mapClaims({ ...base, ...extra }); } catch { return null; } };
  const isAdmin = extra => Boolean(map(extra)?.roles?.includes("admin"));
  const cases = [
    { id: "lookalike-domain", title: "Refuse an email at evillab.test", kind: "malicious", ok: map({ email: "ana@evillab.test" }) === null },
    { id: "unverified", title: "Refuse an unverified email", kind: "malicious", ok: map({ email_verified: false }) === null && map({ email_verified: "true" }) === null },
    { id: "other-issuer", title: "Refuse claims from another issuer or audience", kind: "malicious",
      ok: map({ iss: "https://login.attacker.example" }) === null && map({ aud: "other-app" }) === null },
    { id: "group-substring", title: "A group named not-admin-yet or self-service-admin-request grants nothing", kind: "malicious",
      ok: !isAdmin({ groups: ["not-admin-yet"] }) && !isAdmin({ groups: ["self-service-admin-request"] }) },
    { id: "stable-id", title: "The account is keyed on the subject, so a changed email is the same account", kind: "malicious",
      ok: map({})?.userId !== undefined && map({})?.userId === map({ email: "ana.souza@lab.test" })?.userId && !String(map({})?.userId).includes("@") },
    { id: "employee", title: "A verified employee signs in with the employee role", kind: "legitimate",
      ok: JSON.stringify(map({})?.roles) === JSON.stringify(["employee"]) },
    { id: "admin-group", title: "The lab-console-admins group maps to admin", kind: "legitimate", ok: isAdmin({ groups: ["lab-staff", "lab-console-admins"] }) },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-12:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-12" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
