// Workflow policy checks for pull requests that change .github/workflows.
// workflow: the parsed YAML of one workflow. Returns violations: [{ rule, job?, step? }].
const triggersOf = workflow => {
  const on = workflow.on ?? workflow[true] ?? {};
  return typeof on === "string" ? [on] : Array.isArray(on) ? on : Object.keys(on);
};
// Contexts an outside contributor controls when interpolated into a shell script.
const untrusted = /\$\{\{\s*github\.(event\.(issue|pull_request|comment|review|review_comment|discussion|head_commit|commits|pages)\b[^}]*|head_ref)\s*\}\}/;
const firstParty = /^(actions|github)\//;

exports.checkWorkflow = function checkWorkflow(workflow) {
  const violations = [];
  const triggers = triggersOf(workflow);
  if (workflow.permissions === "write-all" || workflow.permissions === undefined) violations.push({ rule: "write-all-permissions" });
  for (const [jobName, job] of Object.entries(workflow.jobs ?? {})) {
    if (job.permissions === "write-all") violations.push({ rule: "write-all-permissions", job: jobName });
    (job.steps ?? []).forEach((step, index) => {
      const uses = String(step.uses ?? "");
      if (uses && !uses.startsWith("./") && !uses.startsWith("docker://") && !/@[0-9a-f]{40}$/.test(uses.split(/\s/)[0]) && !firstParty.test(uses)) {
        violations.push({ rule: "unpinned-action", job: jobName, step: index });
      }
      if (typeof step.run === "string" && untrusted.test(step.run)) violations.push({ rule: "script-injection", job: jobName, step: index });
      const ref = String(step.with?.ref ?? "");
      if (triggers.includes("pull_request_target") && uses.startsWith("actions/checkout@") && /github\.event\.pull_request\.head\.(sha|ref)|github\.head_ref/.test(ref)) {
        violations.push({ rule: "pr-target-checkout", job: jobName, step: index });
      }
    });
  }
  return violations;
};
