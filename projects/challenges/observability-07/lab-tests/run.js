const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { evaluate } = require(path.join(workspacePath, "alertRules.cjs"));
  const t0 = Date.UTC(2026, 11, 9, 14, 0, 0), min = 60_000;
  const ev = (type, actor, offsetMin, extra = {}) => ({ type, actor, target: extra.target ?? actor, at: t0 + offsetMin * min, ...extra });
  const rules = events => { try { return (evaluate(events) ?? []).map(alert => alert.rule); } catch { return null; } };
  const raises = (events, rule) => Boolean(rules(events)?.includes(rule));
  const history = [ev("login.success", "ana", -3000, { country: "BR" }), ev("login.success", "ana", -1500, { country: "BR" })];
  const cases = [
    { id: "admin-grant", title: "Granting the admin role raises an alert", kind: "malicious",
      ok: raises([ev("role.granted", "it-bot", 0, { target: "carl", role: "admin" })], "privileged-role-granted") },
    { id: "mfa-off", title: "Disabling MFA raises an alert", kind: "malicious", ok: raises([ev("mfa.disabled", "carl", 0)], "mfa-disabled") },
    { id: "admin-key", title: "Creating an API key with admin role raises an alert", kind: "malicious",
      ok: raises([ev("apikey.created", "carl", 0, { role: "admin" })], "admin-api-key") },
    { id: "audit-off", title: "Turning off the audit log raises an alert", kind: "malicious", ok: raises([ev("auditlog.disabled", "carl", 0)], "audit-disabled") },
    { id: "takeover", title: "A login from a new country then a password change within 10 minutes raises an alert", kind: "malicious",
      ok: raises([...history, ev("login.success", "ana", 0, { country: "RO" }), ev("password.changed", "ana", 4)], "new-country-then-credential-change") },
    { id: "routine", title: "Routine activity raises nothing", kind: "legitimate",
      ok: rules([...history, ev("login.success", "ana", 0, { country: "BR" }), ev("password.changed", "ana", 3),
        ev("role.granted", "it-bot", 5, { target: "dan", role: "viewer" }), ev("apikey.created", "dan", 6, { role: "read-only" })])?.length === 0 },
    { id: "travel", title: "A login abroad with no credential change raises nothing", kind: "legitimate",
      ok: rules([...history, ev("login.success", "ana", 0, { country: "PT" }), ev("password.changed", "ana", 180)])?.length === 0 },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-07:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-07" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
