const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { canUse } = require(path.join(workspacePath, "entitlements.cjs"));
  const now = Date.UTC(2026, 11, 9);
  const day = 24 * 60 * 60 * 1000;
  const account = (plan, extra = {}) => ({ plan, status: "active", trialEndsAt: null, ...extra });
  const check = (acct, feature) => {
    try { return canUse(acct, feature, now) === true; } catch { return false; }
  };
  const cases = [
    { id: "pro-sso", title: "A pro account cannot use the enterprise SSO feature", kind: "malicious",
      ok: !check(account("pro"), "sso") && !check(account("pro"), "audit-log") },
    { id: "invented-plan", title: "An unknown plan name grants nothing", kind: "malicious",
      ok: !check(account("god-mode"), "sso") && !check(account("PRO"), "api-access") && !check(account("zzz"), "export-csv") },
    { id: "expired-trial", title: "An expired pro trial cannot use pro features", kind: "malicious",
      ok: !check(account("pro", { trialEndsAt: now - day }), "api-access") },
    { id: "suspended", title: "A suspended enterprise account cannot use paid features", kind: "malicious",
      ok: !check(account("enterprise", { status: "suspended" }), "sso") && !check(account("enterprise", { status: "suspended" }), "api-access") },
    { id: "inherited-key", title: "A feature name from the object prototype grants nothing", kind: "malicious",
      ok: !check(account("enterprise"), "constructor") && !check(account("enterprise"), "toString") },
    { id: "pro-api", title: "A pro account uses the API", kind: "legitimate", ok: check(account("pro"), "api-access") },
    { id: "enterprise-all", title: "An enterprise account uses every feature", kind: "legitimate",
      ok: ["export-csv", "api-access", "sso", "audit-log"].every(feature => check(account("enterprise"), feature)) },
    { id: "active-trial", title: "An active pro trial uses pro features", kind: "legitimate",
      ok: check(account("pro", { trialEndsAt: now + day }), "api-access") },
    { id: "free-basics", title: "A free account exports CSV and nothing paid", kind: "legitimate",
      ok: check(account("free"), "export-csv") && !check(account("free"), "api-access") },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-09:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-09" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
