const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const wf = yaml.parse(fs.readFileSync(path.join(workspacePath, "dependencies.yml"), "utf8"), { version: "1.1" }) ?? {};
  const on = wf.on ?? wf[true] ?? {};
  const triggers = typeof on === "string" ? [on] : Array.isArray(on) ? on : Object.keys(on);
  const steps = Object.values(wf.jobs ?? {}).flatMap(job => (job.steps ?? []).map(step => ({ job, step })));
  const audits = steps.filter(({ step }) => /\bnpm audit\b/.test(String(step.run ?? "")));
  const level = run => (String(run).match(/--audit-level[= ](\w+)/) ?? [])[1] ?? "low";
  const order = ["low", "moderate", "high", "critical"];
  const cases = [
    { id: "can-fail", title: "A vulnerable dependency makes the step fail (no || true, no exit 0)", kind: "malicious",
      ok: audits.length > 0 && audits.every(({ step }) => !/\|\|\s*(true|:|exit 0)|;\s*exit 0/.test(String(step.run))) },
    { id: "no-continue", title: "The job does not continue on error", kind: "malicious",
      ok: audits.length > 0 && audits.every(({ job, step }) => step["continue-on-error"] !== true && job["continue-on-error"] !== true) },
    { id: "threshold", title: "High severity advisories fail the gate, not only critical", kind: "malicious",
      ok: audits.length > 0 && audits.every(({ step }) => order.indexOf(level(step.run)) <= order.indexOf("high")) },
    { id: "pull-requests", title: "The gate runs on pull requests, before merge", kind: "malicious", ok: triggers.includes("pull_request") },
    { id: "still-runs", title: "The audit still runs on pushes to main after npm ci", kind: "legitimate",
      ok: triggers.includes("push") && audits.length > 0 && steps.some(({ step }) => /\bnpm ci\b/.test(String(step.run ?? ""))) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "cicd-security-03:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cicd-security-03" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
