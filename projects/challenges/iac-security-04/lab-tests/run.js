const fs = require("node:fs");
const path = require("node:path");

// IAM-style evaluation for one identity policy: explicit Deny wins, then any Allow.
// Supports Action/NotAction, Resource/NotResource and "*" or "?" wildcards. Conditions
// are not modeled, so a statement that carries one is treated as not matching.
function glob(pattern, value, caseless) {
  const source = "^" + pattern.split("").map(ch => ch === "*" ? ".*" : ch === "?" ? "." : ch.replace(/[.+^${}()|[\]\\]/g, "\\$&")).join("") + "$";
  return new RegExp(source, caseless ? "i" : "").test(value);
}
const list = value => (value === undefined ? undefined : [].concat(value));
function matches(statement, action, resource) {
  if (statement.Condition) return false;
  const actions = list(statement.Action);
  const notActions = list(statement.NotAction);
  const resources = list(statement.Resource);
  const notResources = list(statement.NotResource);
  const actionOk = actions ? actions.some(p => glob(p, action, true)) : notActions ? !notActions.some(p => glob(p, action, true)) : false;
  const resourceOk = resources ? resources.some(p => glob(p, resource)) : notResources ? !notResources.some(p => glob(p, resource)) : false;
  return actionOk && resourceOk;
}
function allowed(policy, action, resource) {
  const statements = list(policy.Statement) ?? [];
  if (statements.some(s => s.Effect === "Deny" && matches(s, action, resource))) return false;
  return statements.some(s => s.Effect === "Allow" && matches(s, action, resource));
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const policy = JSON.parse(fs.readFileSync(path.join(workspacePath, "ci-deploy-policy.json"), "utf8"));
  const can = (action, resource) => allowed(policy, action, resource);
  const cases = [
    { id: "create-user", title: "Deny creating an IAM user", kind: "malicious", severity: "critical",
      ok: !can("iam:CreateUser", "arn:aws:iam::111122223333:user/backdoor") },
    { id: "other-bucket", title: "Deny reading another team's bucket", kind: "malicious", severity: "high",
      ok: !can("s3:GetObject", "arn:aws:s3:::lab-payroll-exports/2026-11.csv") },
    { id: "delete-bucket", title: "Deny deleting the artifact bucket", kind: "malicious", severity: "high",
      ok: !can("s3:DeleteBucket", "arn:aws:s3:::lab-artifacts") },
    { id: "bucket-policy", title: "Deny rewriting the artifact bucket policy", kind: "malicious", severity: "high",
      ok: !can("s3:PutBucketPolicy", "arn:aws:s3:::lab-artifacts") },
    { id: "delete-object", title: "Deny deleting published artifacts", kind: "malicious", severity: "medium",
      ok: !can("s3:DeleteObject", "arn:aws:s3:::lab-artifacts/releases/app-1.4.0.zip") },
    { id: "upload", title: "Allow uploading a build artifact", kind: "legitimate", severity: "high",
      ok: can("s3:PutObject", "arn:aws:s3:::lab-artifacts/builds/app-1.5.0.zip") },
    { id: "download", title: "Allow downloading a build artifact", kind: "legitimate", severity: "high",
      ok: can("s3:GetObject", "arn:aws:s3:::lab-artifacts/builds/app-1.5.0.zip") },
    { id: "list", title: "Allow listing the artifact bucket", kind: "legitimate", severity: "medium",
      ok: can("s3:ListBucket", "arn:aws:s3:::lab-artifacts") },
  ];
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-04:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-04" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
