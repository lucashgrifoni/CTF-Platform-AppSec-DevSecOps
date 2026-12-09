const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

const glob = (pattern, value) => new RegExp("^" + String(pattern).split("*").map(s => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$").test(value);
function canAssume(trust, claims) {
  return [].concat(trust?.Statement ?? []).some(s => s.Effect === "Allow"
    && [].concat(s.Action ?? []).includes("sts:AssumeRoleWithWebIdentity")
    && String(s.Principal?.Federated ?? "").endsWith("oidc-provider/token.actions.githubusercontent.com")
    && Object.entries(s.Condition ?? {}).every(([op, block]) => Object.entries(block).every(([key, expected]) => {
      const value = claims[key.replace("token.actions.githubusercontent.com:", "")];
      const list = [].concat(expected);
      if (op === "StringEquals") return list.includes(value);
      if (op === "StringLike") return list.some(p => glob(p, value));
      return false;
    }))
    && Object.keys(s.Condition ?? {}).length > 0);
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const wfText = fs.readFileSync(path.join(workspacePath, "deploy.yml"), "utf8");
  const wf = yaml.parse(wfText, { version: "1.1" }) ?? {};
  let trust = null;
  try { trust = JSON.parse(fs.readFileSync(path.join(workspacePath, "trust-policy.json"), "utf8")); } catch { trust = null; }
  const job = wf.jobs?.deploy ?? {};
  const aws = (job.steps ?? []).find(step => String(step.uses ?? "").startsWith("aws-actions/configure-aws-credentials@"));
  const assume = sub => trust !== null && canAssume(trust, { sub, aud: "sts.amazonaws.com" });
  const cases = [
    { id: "no-static-keys", title: "No long-lived AWS access keys are used", kind: "malicious", ok: !/AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY|aws-access-key-id/i.test(wfText) },
    { id: "other-repo", title: "Another repository in the organization cannot assume the deploy role", kind: "malicious", ok: !assume("repo:lab-org/intern-sandbox:ref:refs/heads/main") },
    { id: "pull-request", title: "A pull request workflow cannot assume the deploy role", kind: "malicious", ok: !assume("repo:lab-org/lab-app:pull_request") },
    { id: "feature-branch", title: "A feature branch cannot assume the deploy role", kind: "malicious", ok: !assume("repo:lab-org/lab-app:ref:refs/heads/try-something") },
    { id: "audience", title: "A token minted for another audience is refused", kind: "malicious",
      ok: trust !== null && !canAssume(trust, { sub: "repo:lab-org/lab-app:environment:production", aud: "https://attacker.example" }) },
    { id: "deploy-works", title: "The production environment job gets short-lived credentials through OIDC", kind: "legitimate",
      ok: assume("repo:lab-org/lab-app:environment:production") && job.permissions?.["id-token"] === "write"
        && aws?.with?.["role-to-assume"] === "arn:aws:iam::111122223333:role/lab-app-deploy" && job.environment === "production" },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "cicd-security-08:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cicd-security-08" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
