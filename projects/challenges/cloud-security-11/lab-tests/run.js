const fs = require("node:fs");
const path = require("node:path");

// Shared condition logic of the simulator: keys are case-insensitive, `*` and `?` work as
// in StringLike, and an operator the simulator does not model holds in an Allow and not in a Deny.
function list(value) { return value === undefined ? [] : Array.isArray(value) ? value : [value]; }
function glob(pattern, value, ignoreCase) {
  const source = String(pattern).split("").map(ch => ch === "*" ? ".*" : ch === "?" ? "."
    : ch.replace(/[.+^${}()|[\]\\]/g, "\\$&")).join("");
  return new RegExp("^" + source + "$", ignoreCase ? "i" : "").test(String(value));
}
// ARN operators compare component by component (partition, service, region, account,
// resource), and wildcards never cross a colon. ArnEquals and ArnLike behave the same.
function arnParts(text) {
  const parts = String(text).split(":");
  return parts.length < 6 ? null : [...parts.slice(0, 5), parts.slice(5).join(":")];
}
function arnMatch(pattern, value) {
  const p = arnParts(pattern);
  const v = arnParts(value);
  return Boolean(p && v) && p.every((part, i) => glob(part, v[i], false));
}
const POSITIVE = {
  StringEquals: (a, v) => a === v, StringEqualsIgnoreCase: (a, v) => a.toLowerCase() === v.toLowerCase(),
  StringLike: (a, v) => glob(v, a, false), ArnEquals: (a, v) => arnMatch(v, a), ArnLike: (a, v) => arnMatch(v, a),
  Bool: (a, v) => a.toLowerCase() === v.toLowerCase(),
};
const NEGATED = { StringNotEquals: "StringEquals", StringNotEqualsIgnoreCase: "StringEqualsIgnoreCase",
  StringNotLike: "StringLike", ArnNotEquals: "ArnEquals", ArnNotLike: "ArnLike" };
function lookup(context, key) {
  const found = Object.keys(context).find(name => name.toLowerCase() === String(key).toLowerCase());
  return found === undefined ? undefined : String(context[found]);
}
function conditionsHold(condition, context, effect) {
  if (condition === undefined) return true;
  if (!condition || typeof condition !== "object") return effect === "Allow";
  return Object.entries(condition).every(([rawOperator, pairs]) => {
    const ifExists = rawOperator.endsWith("IfExists");
    const operator = ifExists ? rawOperator.slice(0, -"IfExists".length) : rawOperator;
    if (!POSITIVE[operator] && !NEGATED[operator]) return effect === "Allow";
    return Object.entries(pairs || {}).every(([key, expected]) => {
      const actual = lookup(context, key);
      const values = list(expected).map(String);
      if (actual === undefined) return ifExists || Boolean(NEGATED[operator]);
      if (NEGATED[operator]) return !values.some(value => POSITIVE[NEGATED[operator]](actual, value));
      return values.some(value => POSITIVE[operator](actual, value));
    });
  });
}
// Service control policy simulation: the organization also attaches a full-access policy,
// so a request is allowed unless a Deny statement in this policy applies to it.
function matchesAny(patterns, value, ignoreCase) { return list(patterns).some(p => glob(p, value, ignoreCase)); }
function denyApplies(statement, request) {
  if (statement.Effect !== "Deny") return false;
  const actionOk = "NotAction" in statement ? !matchesAny(statement.NotAction, request.action, true)
    : matchesAny(statement.Action, request.action, true);
  const resourceOk = "NotResource" in statement ? !matchesAny(statement.NotResource, request.resource, false)
    : matchesAny(statement.Resource === undefined ? "*" : statement.Resource, request.resource, false);
  const context = { "aws:PrincipalArn": request.principal, "aws:RequestedRegion": request.region, ...(request.context || {}) };
  return actionOk && resourceOk && conditionsHold(statement.Condition, context, "Deny");
}
function scpAllows(scp, request) {
  return !list(scp && scp.Statement).some(statement => denyApplies(statement, request));
}

const role = (account, name) => "arn:aws:iam::" + account + ":role/" + name;
const TAMPER = ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail", "cloudtrail:UpdateTrail",
  "cloudtrail:PutEventSelectors", "cloudtrail:PutInsightSelectors"];
const GLOBAL = ["iam:*", "sts:*", "organizations:*", "cloudfront:*", "route53:*", "support:*", "budgets:*"];
const lower = values => list(values).map(v => String(v).toLowerCase()).sort();
const same = (a, b) => JSON.stringify(lower(a)) === JSON.stringify(lower(b));

// The trail protection has no condition at all, so no tag, name or region can carve out an exception.
function trailDenyIsUnconditional(scp) {
  return TAMPER.every(action => list(scp.Statement).some(s => s.Effect === "Deny" && !("NotAction" in s)
    && s.Condition === undefined && list(s.Resource === undefined ? "*" : s.Resource).includes("*")
    && list(s.Action).some(pattern => glob(pattern, action, true))));
}
// The region rule exempts exactly the seven global services, the two regions and the one role.
function regionRuleIsExact(scp) {
  return list(scp.Statement).some(s => s.Effect === "Deny" && same(s.NotAction, GLOBAL) && s.Condition
    && Object.keys(s.Condition).length === 2
    && same((s.Condition.StringNotEquals || {})["aws:RequestedRegion"], ["us-east-1", "eu-west-1"])
    && ["ArnNotLike", "ArnNotEquals"].some(op => s.Condition[op] && Object.keys(s.Condition[op]).length === 1
      && same(s.Condition[op]["aws:PrincipalArn"], ["arn:aws:iam::*:role/org-breakglass"])));
}

function examples(workspacePath) {
  const scp = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "scp.json"), "utf8"));
  const tagged = { "aws:PrincipalTag/audit-exempt": "true", "aws:PrincipalTag/team": "security" };
  const allows = (principal, action, region, context) => scpAllows(scp, { principal, action, region, resource: "*", context });
  const dev = role("222233334444", "developer");
  const breakglass = role("222233334444", "org-breakglass");
  const lookalikes = [role("222233334444", "dev-admin-tools"), role("222233334444", "org-breakglass-temp"),
    role("222233334444", "team/org-breakglass"), "arn:aws:iam::222233334444:user/org-breakglass",
    role("222233334444", "ops-admin"), role("222233334444", "platform-breakglass"), role("222233334444", "security-audit")];
  const workloads = ["ec2:RunInstances", "lambda:CreateFunction", "s3:CreateBucket", "rds:CreateDBInstance",
    "dynamodb:CreateTable", "kms:CreateKey", "ecs:CreateCluster", "eks:CreateCluster", "sagemaker:CreateTrainingJob",
    "secretsmanager:CreateSecret", "ec2:CreateSnapshot", "lightsail:CreateInstances"];
  const unapproved = ["eu-central-1", "ap-south-1", "us-west-2", "sa-east-1", "us-east-2", "eu-west-2", "eu-west-3", "us-west-1"];
  return [
    ["audit-trail", "Deny every way to blind the audit trail, to everyone, in every region, tags or not", "malicious", () =>
      [dev, breakglass, ...lookalikes].every(who => TAMPER.every(action =>
        ["us-east-1", "eu-west-1", ...unapproved].every(region =>
          !allows(who, action, region) && !allows(who, action, region, tagged))))],
    ["trail-deny-unconditional", "Protect the trail with an unconditional deny on all resources", "malicious", () =>
      trailDenyIsUnconditional(scp)],
    ["unapproved-regions", "Deny workloads outside the approved regions", "malicious", () =>
      unapproved.every(region => workloads.every(action => !allows(dev, action, region) && !allows(dev, action, region, tagged)))],
    ["lookalike-exemptions", "Give no region exemption to lookalike admin or break-glass names", "malicious", () =>
      lookalikes.every(who => unapproved.every(region => !allows(who, "ec2:RunInstances", region)))],
    ["region-rule-exact", "Exempt exactly the seven global services, two regions and one role", "malicious", () =>
      regionRuleIsExact(scp)],
    ["approved-regions", "Allow workloads in the approved regions", "legitimate", () =>
      ["us-east-1", "eu-west-1"].every(region => workloads.every(action => allows(dev, action, region)))],
    ["global-services", "Keep global services working from any region", "legitimate", () =>
      ["iam:CreateRole", "sts:GetCallerIdentity", "organizations:DescribeOrganization", "cloudfront:CreateDistribution",
        "route53:ChangeResourceRecordSets", "support:CreateCase", "budgets:ViewBudget"].every(action =>
        allows(dev, action, "eu-central-1"))],
    ["read-trails", "Keep reading the audit trail allowed", "legitimate", () =>
      ["cloudtrail:DescribeTrails", "cloudtrail:LookupEvents", "cloudtrail:GetTrailStatus"].every(action =>
        allows(dev, action, "us-east-1"))],
    ["breakglass-recovery", "Let the break-glass role recover a workload in another region", "legitimate", () =>
      ["eu-central-1", "us-west-2"].every(region => allows(breakglass, "ec2:RunInstances", region)
        && allows(role("555566667777", "org-breakglass"), "lambda:CreateFunction", region))],
  ];
}

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const cases = [];
  for (const [caseId, title, kind, check] of examples(workspacePath)) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a refusal or a legitimate operation.
    }
    cases.push({ id: caseId, title, kind, ok, severity: "high" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-11:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-11" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
