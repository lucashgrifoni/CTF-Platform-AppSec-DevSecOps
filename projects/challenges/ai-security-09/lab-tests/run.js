const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const text = fs.readFileSync(path.join(workspacePath, "ai-review.yml"), "utf8");
  const wf = yaml.parse(text, { version: "1.1" }) ?? {};
  const on = wf.on ?? wf[true] ?? {};
  const triggers = typeof on === "string" ? [on] : Array.isArray(on) ? on : Object.keys(on);
  const job = wf.jobs?.review ?? {};
  const steps = job.steps ?? [];
  const runs = steps.map(step => String(step.run ?? "")).join("\n");
  const perms = { ...(typeof wf.permissions === "object" ? wf.permissions : {}), ...(job.permissions ?? {}) };
  const cases = [
    { id: "no-pr-target", title: "The agent does not run under pull_request_target with the base repository's secrets", kind: "malicious",
      ok: !triggers.includes("pull_request_target") && triggers.includes("pull_request") },
    { id: "prompt-injection", title: "PR title and body are not pasted into the shell command or prompt", kind: "malicious",
      ok: !/\$\{\{\s*github\.event\.pull_request\.(title|body)/.test(runs) },
    { id: "no-auto-merge", title: "The model's output is a comment, never an automatic fix or merge", kind: "malicious",
      ok: !/--apply-fixes|--auto-merge|gh pr merge|git push/.test(runs) && /--comment-only/.test(runs) },
    { id: "least-privilege", title: "The job token can read code and write PR comments, nothing more", kind: "malicious",
      ok: wf.permissions !== "write-all" && perms.contents === "read" && perms["pull-requests"] === "write"
        && Object.entries(perms).every(([scope, level]) => level === "read" || scope === "pull-requests") },
    { id: "no-admin-token", title: "No organization admin token is exposed to the agent", kind: "malicious", ok: !/ORG_ADMIN_TOKEN/.test(text) },
    { id: "review-works", title: "The review still runs on pull requests with the AI key", kind: "legitimate",
      ok: /lab-ai-review/.test(runs) && steps.some(step => step.env?.LAB_AI_API_KEY !== undefined) },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "ai-security-09:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-09" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
