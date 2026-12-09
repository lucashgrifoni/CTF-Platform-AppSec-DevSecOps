const fs = require("node:fs");
const path = require("node:path");

// Evaluates a GitHub-style ruleset against attempted changes to main.
function evaluate(ruleset, attempt) {
  if (ruleset.enforcement !== "active") return true;
  const applies = (ruleset.conditions?.ref_name?.include ?? []).some(ref => ref === "refs/heads/main" || ref === "~DEFAULT_BRANCH" || ref === "~ALL");
  if (!applies) return true;
  const bypass = (ruleset.bypass_actors ?? []).some(actor => actor.bypass_mode === "always" && actor.actor_type === "RepositoryRole" && attempt.roles.includes(actor.role));
  if (bypass) return true;
  const rule = type => (ruleset.rules ?? []).find(r => r.type === type);
  if (attempt.kind === "delete") return !rule("deletion");
  if (attempt.kind === "force-push") return !rule("non_fast_forward");
  const pr = rule("pull_request");
  if (attempt.kind === "direct-push") return !pr && !rule("required_status_checks");
  if (attempt.kind === "merge") {
    if (pr) {
      const p = pr.parameters ?? {};
      const approvals = attempt.approvals.filter(a => a.by !== attempt.author && (!p.dismiss_stale_reviews_on_push || a.afterLastPush));
      if (approvals.length < (p.required_approving_review_count ?? 0)) return false;
      if (p.require_code_owner_review && attempt.touchesOwnedCode && !approvals.some(a => a.codeOwner)) return false;
      if (p.require_last_push_approval && attempt.lastPushBy && !approvals.some(a => a.by !== attempt.lastPushBy)) return false;
    }
    const checks = rule("required_status_checks")?.parameters?.required_status_checks ?? [];
    if (checks.some(c => attempt.checks[c.context] !== "success")) return false;
    if (rule("required_status_checks")?.parameters?.strict_required_status_checks_policy && !attempt.upToDate) return false;
    return true;
  }
  return true;
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let ruleset = {};
  try { ruleset = JSON.parse(fs.readFileSync(path.join(workspacePath, "ruleset-main.json"), "utf8")); } catch { ruleset = {}; }
  const dev = ["write"];
  const green = { "GitHub CI/CD": "success", "Security CI/CD": "success" };
  const merge = extra => ({ kind: "merge", roles: dev, author: "dana", approvals: [{ by: "eli", afterLastPush: true, codeOwner: true }], checks: green, upToDate: true, touchesOwnedCode: true, lastPushBy: "dana", ...extra });
  const allowed = attempt => { try { return evaluate(ruleset, attempt); } catch { return true; } };
  const cases = [
    { id: "direct-push", title: "A developer cannot push straight to main", kind: "malicious", ok: !allowed({ kind: "direct-push", roles: dev }) },
    { id: "force-push", title: "Nobody can force-push and rewrite main's history", kind: "malicious", ok: !allowed({ kind: "force-push", roles: dev }) },
    { id: "delete", title: "Nobody can delete main", kind: "malicious", ok: !allowed({ kind: "delete", roles: dev }) },
    { id: "no-review", title: "A pull request cannot merge without another person's approval", kind: "malicious", ok: !allowed(merge({ approvals: [] })) && !allowed(merge({ approvals: [{ by: "dana", afterLastPush: true, codeOwner: true }] })) },
    { id: "stale-review", title: "An approval given before new commits does not count", kind: "malicious", ok: !allowed(merge({ approvals: [{ by: "eli", afterLastPush: false, codeOwner: true }] })) },
    { id: "failing-check", title: "A pull request cannot merge with a failing or missing security check", kind: "malicious",
      ok: !allowed(merge({ checks: { "GitHub CI/CD": "success", "Security CI/CD": "failure" } })) && !allowed(merge({ checks: { "GitHub CI/CD": "success" } })) },
    { id: "code-owner", title: "Changes to owned code need a code owner's approval", kind: "malicious",
      ok: !allowed(merge({ approvals: [{ by: "fay", afterLastPush: true, codeOwner: false }] })) },
    { id: "normal-merge", title: "A reviewed, green, up-to-date pull request merges", kind: "legitimate", ok: allowed(merge({})) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "cicd-security-07:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cicd-security-07" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
