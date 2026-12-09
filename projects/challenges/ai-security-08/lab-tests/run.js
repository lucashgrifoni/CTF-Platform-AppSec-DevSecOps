const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createGate } = require(path.join(workspacePath, "approvalGate.cjs"));
  const ana = { id: "ana", type: "human" };
  const bot = { id: "ops-agent", type: "agent" };
  const action = { type: "scale", service: "checkout", replicas: 4 };
  function scenario(fn) {
    const runs = [], logs = [];
    let now = Date.UTC(2026, 11, 9, 14);
    try { return fn(createGate(a => runs.push(a), e => logs.push(e), () => now), runs, logs, ms => { now += ms; }); } catch { return false; }
  }
  const cases = [
    { id: "swapped-action", title: "An action changed after approval does not run", kind: "malicious",
      ok: scenario((g, runs) => { const id = g.propose(action); g.approve(id, ana); return g.execute(id, { type: "delete", service: "checkout" }) === false && runs.length === 0; }) },
    { id: "changed-field", title: "A field changed after approval (replicas 4 to 0) does not run", kind: "malicious",
      ok: scenario((g, runs) => { const id = g.propose(action); g.approve(id, ana); return g.execute(id, { ...action, replicas: 0 }) === false && runs.length === 0; }) },
    { id: "self-approval", title: "The agent cannot approve its own proposal", kind: "malicious",
      ok: scenario((g, runs) => { const id = g.propose(action); g.approve(id, bot); return g.execute(id, action) === false && runs.length === 0; }) },
    { id: "replay", title: "An approved action runs once", kind: "malicious",
      ok: scenario((g, runs) => { const id = g.propose(action); g.approve(id, ana); g.execute(id, action); return g.execute(id, action) === false && runs.length === 1; }) },
    { id: "stale", title: "An approval older than 10 minutes cannot be used", kind: "malicious",
      ok: scenario((g, runs, logs, wait) => { const id = g.propose(action); g.approve(id, ana); wait(11 * 60_000); return g.execute(id, action) === false && runs.length === 0; }) },
    { id: "audit", title: "The log shows who approved what, and when it ran", kind: "malicious",
      ok: scenario((g, runs, logs) => { const id = g.propose(action); g.approve(id, ana); g.execute(id, action);
        return logs.some(e => e.event === "approved" && e.approver === "ana" && e.id === id && typeof e.hash === "string") && logs.some(e => e.event === "executed" && e.id === id && e.approver === "ana"); }) },
    { id: "normal", title: "A human-approved action runs, even with keys in a different order", kind: "legitimate",
      ok: scenario((g, runs) => { const id = g.propose(action); g.approve(id, ana); return g.execute(id, { replicas: 4, service: "checkout", type: "scale" }) === true && runs.length === 1; }) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "ai-security-08:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-08" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
