const path = require("node:path");

const SHA = "08eba0b27e820071cde6df949e0beb9ba4906955";
exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { checkWorkflow } = require(path.join(workspacePath, "workflowPolicy.cjs"));
  const rules = wf => { try { return (checkWorkflow(wf) ?? []).map(v => v.rule); } catch { return null; } };
  const flags = (wf, rule) => Boolean(rules(wf)?.includes(rule));
  const base = steps => ({ on: { pull_request: {} }, permissions: { contents: "read" }, jobs: { build: { "runs-on": "ubuntu-24.04", steps } } });
  const cases = [
    { id: "injection-title", title: "Flag an issue title interpolated into a run script", kind: "malicious",
      ok: flags({ on: { issues: { types: ["opened"] } }, permissions: { contents: "read" }, jobs: { triage: { "runs-on": "ubuntu-24.04", steps: [{ run: 'echo "New issue: ${{ github.event.issue.title }}"' }] } } }, "script-injection") },
    { id: "injection-head-ref", title: "Flag the PR branch name interpolated into a run script", kind: "malicious",
      ok: flags(base([{ run: "git checkout ${{ github.head_ref }}" }]), "script-injection") },
    { id: "pr-target", title: "Flag pull_request_target that checks out the PR's code", kind: "malicious",
      ok: flags({ on: { pull_request_target: {} }, permissions: { contents: "read" }, jobs: { test: { "runs-on": "ubuntu-24.04", steps: [{ uses: `actions/checkout@${SHA}`, with: { ref: "${{ github.event.pull_request.head.sha }}" } }, { run: "npm test" }] } } }, "pr-target-checkout") },
    { id: "unpinned", title: "Flag a third-party action referenced by a tag", kind: "malicious",
      ok: flags(base([{ uses: "tj-actions/changed-files@v46" }]), "unpinned-action") },
    { id: "default-permissions", title: "Flag a workflow that does not set permissions", kind: "malicious",
      ok: flags({ on: { push: {} }, jobs: { build: { "runs-on": "ubuntu-24.04", steps: [{ run: "make" }] } } }, "write-all-permissions") },
    { id: "clean", title: "A pinned, least-privilege workflow using env for untrusted values passes", kind: "legitimate",
      ok: rules({ on: { pull_request: {}, issues: {} }, permissions: { contents: "read" }, jobs: { build: { "runs-on": "ubuntu-24.04", steps: [
        { uses: `actions/checkout@${SHA}`, with: { "persist-credentials": false } },
        { uses: "tj-actions/changed-files@ed68ef82c095e0d48ec87eccea555d944a631a4c" },
        { run: 'echo "Title: $TITLE"', env: { TITLE: "${{ github.event.issue.title }}" } },
        { run: "echo ${{ github.sha }} ${{ github.repository }}" },
      ] } } })?.length === 0 },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "cicd-security-11:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cicd-security-11" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
