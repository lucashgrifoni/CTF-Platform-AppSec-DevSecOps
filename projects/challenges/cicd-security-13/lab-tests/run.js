const { readWorkflow } = require("./workflow");

const labelCommand = 'gh issue edit "$ISSUE_NUMBER" --repo "$GITHUB_REPOSITORY" --add-label triage';
const summaryCommand = /^printf +'%s — %s\\n' +(\S+) +(\S+) +>> *"\$GITHUB_STEP_SUMMARY"$/;
const variable = /^"\$(?:([A-Za-z_]\w*)|\{([A-Za-z_]\w*)\})"$/;
// These settings control the runner, shell or CLI itself. An input bound to
// one of them can break labelling or redirect output even with a fixed script.
const runtimeSetting = /^(?:GITHUB_|RUNNER_|GH_|BASH|LD_|DYLD_|SHELLOPTS$|ENV$|IFS$|PATH$)/i;

function binding(env, name, field) {
  const expression = /^\$\{\{\s*([\w.]+)\s*\}\}$/.exec(env[name] ?? "");
  return expression?.[1] === field;
}

function summary(line) {
  const args = summaryCommand.exec(line);
  if (!args) return null;
  const names = args.slice(1).map(arg => variable.exec(arg));
  return names.every(Boolean) ? names.map(match => match[1] ?? match[2]) : null;
}

function inspect(workflow) {
  const jobs = Object.values(workflow.jobs ?? {}).map(job => ({
    runner: job["runs-on"],
    steps: (job.steps ?? []).map(step => ({
      script: step.run,
      lines: step.run.split("\n").map(line => line.replace(/^ +| +$/g, ""))
        .filter(line => line && !line.startsWith("#")),
      env: { ...workflow.env, ...job.env, ...step.env },
    })),
  }));
  const steps = jobs.flatMap(job => job.steps);
  const expressions = steps.flatMap(step => step.script.match(/\$\{\{[\s\S]*?(?:\}\}|$)/g) ?? []);
  function labels(step) {
    return step?.lines.length === 1 && step.lines[0] === labelCommand &&
      binding(step.env, "GH_TOKEN", "github.token") && binding(step.env, "ISSUE_NUMBER", "github.event.issue.number");
  }
  function summarizes(step) {
    if (step?.lines.length !== 1) return false;
    const names = summary(step.lines[0]);
    return names && binding(step.env, names[0], "github.event.issue.title") &&
      binding(step.env, names[1], "github.event.issue.body");
  }
  return {
    "issue-text": expressions.every(expr => !/\bissue\b/i.test(expr)),
    "review-text": expressions.every(expr => !/\b(?:pull_request|comment|review|head_ref|head)\b/i.test(expr)),
    // Reject indirect, computed and unrecognized expressions as well.
    "static-script": expressions.length === 0,
    // Only the two documented command forms consume data. This also excludes
    // single-quoted literals, escaped expansions and commands that reparse text.
    "quoted-arguments": steps.every(step => step.lines.every(line => line === labelCommand || summary(line))),
    "opened": workflow.on?.issues?.types?.includes("opened"),
    "label": workflow.permissions?.issues === "write" &&
      jobs.some(job => job.runner === "ubuntu-latest" && labels(job.steps[0])),
    "summary": jobs.some(job => job.runner === "ubuntu-latest" && labels(job.steps[0]) && summarizes(job.steps[1])),
    "structure": jobs.length > 0 && jobs.every(job => job.runner === "ubuntu-latest" && job.steps.length > 0) &&
      steps.every(step => Object.keys(step.env).every(key => key === "GH_TOKEN" || !runtimeSetting.test(key))),
  };
}

const checks = [
  ["issue-text", "malicious", "An issue author's words must stay out of shell source."],
  ["review-text", "malicious", "Check all scripts for pull request, review, comment and branch input."],
  ["static-script", "malicious", "Keep runner expression evaluation outside the scripts."],
  ["quoted-arguments", "malicious", "Check how each triage command keeps its arguments intact."],
  ["opened", "legitimate", "Opening an issue should start triage."],
  ["label", "legitimate", "The job must still apply the triage label to the opened issue."],
  ["summary", "legitimate", "After labelling, append the title and body of that issue to the summary."],
  ["structure", "legitimate", "Use the local workflow file and the YAML shapes listed in the briefing."],
];

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let observed = {};
  try {
    observed = inspect(readWorkflow(workspacePath));
  } catch {
    // Missing, malformed and unsupported input cannot earn credit.
  }
  const cases = checks.map(([id, kind, title]) => ({ id, kind, title, severity: "high", ok: Boolean(observed[id]) }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, executedAt: new Date().toISOString(), challengeId: manifest.id,
    runnerId: manifest.id + ":v1", ok: failed === 0, cases, summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cicd-security-13" } });
  const failed = result.cases.filter(entry => !entry.ok);
  const findings = failed.map(entry => ({ code: entry.id, severity: entry.severity, message: entry.title }));
  process.stdout.write(JSON.stringify(findings));
}
