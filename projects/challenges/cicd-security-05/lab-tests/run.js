const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

const labelsOf = job => [].concat(job?.["runs-on"] ?? []).map(String);
const selfHosted = job => labelsOf(job).includes("self-hosted");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const wf = yaml.parse(fs.readFileSync(path.join(workspacePath, "ci.yml"), "utf8"), { version: "1.1" }) ?? {};
  const jobs = wf.jobs ?? {};
  const prReachable = job => !/github\.event_name\s*==\s*'push'/.test(String(job.if ?? ""));
  const harden = job => (job.steps ?? []).find(step => String(step.uses ?? "").startsWith("step-security/harden-runner@"));
  const checkouts = Object.values(jobs).flatMap(job => (job.steps ?? []).filter(step => String(step.uses ?? "").startsWith("actions/checkout@")));
  const deploy = jobs.deploy;
  const cases = [
    { id: "pr-on-self-hosted", title: "Code from a pull request never runs on the self-hosted production-network runner", kind: "malicious",
      ok: Object.values(jobs).every(job => !(selfHosted(job) && prReachable(job))) },
    { id: "token-scope", title: "The workflow token is read-only by default", kind: "malicious",
      ok: wf.permissions?.contents === "read" || wf.permissions === "read-all" },
    { id: "persisted-token", title: "Checkout does not leave the token in .git/config", kind: "malicious",
      ok: checkouts.length > 0 && checkouts.every(step => step.with?.["persist-credentials"] === false) },
    { id: "deploy-egress", title: "The deploy job can only reach GitHub and the deploy endpoint", kind: "malicious",
      ok: Boolean(deploy) && harden(deploy)?.with?.["egress-policy"] === "block" && /deploy\.lab\.internal:443/.test(String(harden(deploy)?.with?.["allowed-endpoints"] ?? "")) },
    { id: "deploy-gate", title: "Deploy waits for tests and a protected environment", kind: "malicious",
      ok: Boolean(deploy) && [].concat(deploy.needs ?? []).includes("test") && deploy.environment !== undefined },
    { id: "pipeline-works", title: "Tests run on pull requests and deploy still runs on main", kind: "legitimate",
      ok: Boolean(jobs.test) && (jobs.test.steps ?? []).some(step => /npm test/.test(String(step.run ?? ""))) && Boolean(deploy)
        && (deploy.steps ?? []).some(step => /deploy\.sh/.test(String(step.run ?? ""))) && Object.keys(wf.on ?? wf[true] ?? {}).includes("pull_request") },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "cicd-security-05:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cicd-security-05" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
