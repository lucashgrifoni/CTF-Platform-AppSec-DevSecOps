const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createDualControl } = require(path.join(workspacePath, "dualControl.cjs"));
  const ana = { id: "ana", role: "admin" }, bia = { id: "bia", role: "admin" }, carl = { id: "carl", role: "support" };
  const action = { type: "delete-tenant", tenantId: "t-9" };
  function scenario(fn) {
    const runs = [];
    let now = Date.UTC(2026, 11, 9, 14, 0, 0);
    try {
      const dc = createDualControl(a => runs.push(a), () => now);
      return fn(dc, runs, ms => { now += ms; });
    } catch { return false; }
  }
  const cases = [
    { id: "self-approval", title: "The requester cannot approve their own action", kind: "malicious",
      ok: scenario((dc, runs) => { const id = dc.request(ana, action); return dc.approve(ana, id) === false && dc.execute(id) === false && runs.length === 0; }) },
    { id: "pre-approved-flag", title: "A preApproved flag inside the action approves nothing", kind: "malicious",
      ok: scenario((dc, runs) => { const id = dc.request(ana, { ...action, preApproved: true }); return dc.execute(id) === false && runs.length === 0; }) },
    { id: "non-admin-approver", title: "A support agent cannot be the second approver", kind: "malicious",
      ok: scenario((dc, runs) => { const id = dc.request(ana, action); return dc.approve(carl, id) === false && dc.execute(id) === false && runs.length === 0; }) },
    { id: "replay", title: "An approved action runs once, not twice", kind: "malicious",
      ok: scenario((dc, runs) => { const id = dc.request(ana, action); dc.approve(bia, id); return dc.execute(id) && dc.execute(id) === false && runs.length === 1; }) },
    { id: "stale-approval", title: "An approval older than 15 minutes cannot be executed", kind: "malicious",
      ok: scenario((dc, runs, wait) => { const id = dc.request(ana, action); dc.approve(bia, id); wait(16 * 60_000); return dc.execute(id) === false && runs.length === 0; }) },
    { id: "non-admin-request", title: "A support agent cannot request a high-risk action", kind: "malicious",
      ok: scenario((dc, runs) => { const id = dc.request(carl, action); return (id === null || dc.approve(ana, id) === false) && runs.length === 0; }) },
    { id: "two-admins", title: "One admin requests, another approves, and the action runs", kind: "legitimate",
      ok: scenario((dc, runs, wait) => { const id = dc.request(ana, action); const ok = dc.approve(bia, id); wait(5 * 60_000); return ok && dc.execute(id) && runs.length === 1 && runs[0].tenantId === "t-9"; }) },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-11:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-11" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
