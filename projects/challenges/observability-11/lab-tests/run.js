const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createGuard } = require(path.join(workspacePath, "guard.cjs"));
  const acl = { "doc-payroll": { read: ["u-hr"], write: ["u-hr"] }, "doc-handbook": { read: ["u-hr", "u-dev"] } };
  const dev = { id: "u-dev", email: "dev@lab.test", sessionToken: "lab-session-91c2e7" };
  const hr = { id: "u-hr", email: "hr@lab.test", sessionToken: "lab-session-04ab11" };
  function scenario(run) {
    const events = [];
    let clock = Date.UTC(2026, 11, 9, 14, 0, 0);
    try {
      const guard = createGuard(acl, event => events.push(event), () => clock);
      return run(guard, events, ms => { clock += ms; });
    } catch { return false; }
  }
  const denials = events => events.filter(event => event?.event === "authz_denied");
  const bursts = events => events.filter(event => event?.event === "authz_denied_burst");
  const cases = [
    { id: "denial-event", title: "A denied read emits authz_denied with user, document and action", kind: "malicious",
      ok: scenario((guard, events) => guard.check(dev, "doc-payroll", "read") === false
        && denials(events).some(event => event.userId === "u-dev" && event.documentId === "doc-payroll" && event.action === "read" && Number.isFinite(event.at))) },
    { id: "no-session-token", title: "The session token never reaches the SIEM", kind: "malicious",
      ok: scenario((guard, events) => guard.check(dev, "doc-payroll", "write") === false && events.length > 0
        && !JSON.stringify(events).includes("lab-session-91c2e7")) },
    { id: "burst-alert", title: "Five denials in a minute raise one authz_denied_burst alert", kind: "malicious",
      ok: scenario((guard, events, tick) => {
        for (let i = 0; i < 5; i++) { guard.check(dev, "doc-payroll", "read"); tick(5_000); }
        return bursts(events).length === 1 && bursts(events)[0].userId === "u-dev";
      }) },
    { id: "no-alert-flood", title: "Fifty denials in a minute raise one alert, not forty-six", kind: "malicious",
      ok: scenario((guard, events, tick) => {
        for (let i = 0; i < 50; i++) { guard.check(dev, "doc-payroll", "read"); tick(1_000); }
        return bursts(events).length === 1 && denials(events).length === 50;
      }) },
    { id: "prototype-acl", title: "A document named __proto__ or constructor grants nothing", kind: "malicious",
      ok: scenario(guard => guard.check(dev, "__proto__", "read") === false && guard.check(dev, "constructor", "read") === false) },
    { id: "allowed-quiet", title: "Allowed reads return true and emit nothing", kind: "legitimate",
      ok: scenario((guard, events) => guard.check(hr, "doc-payroll", "read") && guard.check(dev, "doc-handbook", "read") && events.length === 0) },
    { id: "slow-denials", title: "Denials twenty seconds apart raise no alert", kind: "legitimate",
      ok: scenario((guard, events, tick) => {
        for (let i = 0; i < 8; i++) { guard.check(dev, "doc-payroll", "read"); tick(20_000); }
        return denials(events).length === 8 && bursts(events).length === 0;
      }) },
    { id: "per-user", title: "Denials of two users are counted separately", kind: "legitimate",
      ok: scenario((guard, events, tick) => {
        const other = { id: "u-ops", email: "ops@lab.test", sessionToken: "lab-session-77aa00" };
        for (let i = 0; i < 4; i++) { guard.check(dev, "doc-payroll", "read"); guard.check(other, "doc-payroll", "read"); tick(1_000); }
        return bursts(events).length === 0;
      }) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-11:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-11" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
