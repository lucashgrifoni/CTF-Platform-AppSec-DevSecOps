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
// Identity policy evaluation: explicit Deny wins, then any matching Allow grants.
// NotAction and NotResource in an Allow are treated as matching, since they grant
// everything they do not name.
function matchesAny(patterns, value, ignoreCase) { return list(patterns).some(p => glob(p, value, ignoreCase)); }
function statementApplies(statement, request) {
  const allow = statement.Effect === "Allow";
  const actionOk = "NotAction" in statement ? (allow || !matchesAny(statement.NotAction, request.action, true))
    : matchesAny(statement.Action, request.action, true);
  const resourceOk = "NotResource" in statement ? (allow || !matchesAny(statement.NotResource, request.resource, false))
    : matchesAny(statement.Resource, request.resource, false);
  return actionOk && resourceOk && conditionsHold(statement.Condition, request.context || {}, statement.Effect);
}
function identityAllows(policy, request) {
  const statements = list(policy && policy.Statement);
  if (statements.some(s => s.Effect === "Deny" && statementApplies(s, request))) return false;
  return statements.some(s => s.Effect === "Allow" && statementApplies(s, request));
}

const ACCOUNT = "arn:aws:iam::111122223333:";
const fn = name => "arn:aws:lambda:us-east-1:111122223333:function:" + name;
const DEV_FUNCTIONS = fn("dev-*");
const FUNCTION_ACTIONS = ["lambda:createfunction", "lambda:updatefunctioncode", "lambda:invokefunction", "lambda:getfunction"];
const READ_ACTIONS = ["iam:getrole", "iam:listroles"];

// Exactly what the briefing allows: no NotAction or NotResource, no action wildcards, function
// actions only on dev-* functions, PassRole only on the one role with the one service condition.
function grantsExactly(policy) {
  const allows = list(policy.Statement).filter(s => s.Effect === "Allow");
  return allows.length > 0 && allows.every(statement => {
    if ("NotAction" in statement || "NotResource" in statement) return false;
    const actions = list(statement.Action).map(a => String(a).toLowerCase());
    const resources = list(statement.Resource).map(String);
    if (actions.length === 0 || resources.length === 0) return false;
    return actions.every(action => {
      if (FUNCTION_ACTIONS.includes(action)) {
        return resources.every(r => r === DEV_FUNCTIONS || /^arn:aws:lambda:us-east-1:111122223333:function:dev-[A-Za-z0-9-]+$/.test(r));
      }
      if (READ_ACTIONS.includes(action)) return true;
      if (action === "iam:passrole") {
        const condition = statement.Condition || {};
        const operators = Object.keys(condition);
        const pairs = operators.length === 1 && operators[0] === "StringEquals" ? Object.entries(condition.StringEquals) : [];
        return resources.every(r => r === ACCOUNT + "role/dev-lambda-exec") && pairs.length === 1
          && pairs[0][0].toLowerCase() === "iam:passedtoservice"
          && JSON.stringify(list(pairs[0][1])) === JSON.stringify(["lambda.amazonaws.com"]);
      }
      return false;
    });
  });
}

function examples(workspacePath) {
  const policy = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "developer-policy.json"), "utf8"));
  const can = (action, resource, context = {}) => identityAllows(policy, { action, resource, context });
  const pass = (role, service) => can("iam:PassRole", ACCOUNT + "role/" + role, { "iam:PassedToService": service });
  const createFunction = (name, role) => can("lambda:CreateFunction", fn(name)) && pass(role, "lambda.amazonaws.com");
  const otherRoles = ["lab-admin-role", "lab-ci-runner", "lab-developer", "dev-admin", "dev-lambda-exec-admin",
    "dev-lambda-exec2", "dev-lambda-exeX", "service-role/dev-lambda-exec"];
  const iamTargets = ["*", ACCOUNT + "role/lab-admin-role", ACCOUNT + "role/dev-lambda-exec", ACCOUNT + "role/lab-developer",
    ACCOUNT + "role/new-role", ACCOUNT + "user/dev-anna", ACCOUNT + "policy/admin", ACCOUNT + "group/admins"];
  const iamWrites = ["iam:CreateRole", "iam:AttachRolePolicy", "iam:PutRolePolicy", "iam:UpdateAssumeRolePolicy",
    "iam:CreatePolicyVersion", "iam:SetDefaultPolicyVersion", "iam:AttachUserPolicy", "iam:PutUserPolicy",
    "iam:AttachGroupPolicy", "iam:PutGroupPolicy", "iam:AddUserToGroup", "iam:CreateAccessKey", "iam:CreateUser",
    "iam:CreateLoginProfile", "iam:UpdateLoginProfile", "iam:UpdateRole", "iam:DeleteRolePermissionsBoundary"];
  const lambdaWrites = ["lambda:CreateFunction", "lambda:UpdateFunctionCode", "lambda:InvokeFunction",
    "lambda:UpdateFunctionConfiguration", "lambda:AddPermission", "lambda:CreateFunctionUrlConfig", "lambda:DeleteFunction"];
  return [
    ["admin-role", "Refuse a function that runs as the admin role", "malicious", () =>
      !createFunction("dev-orders", "lab-admin-role") && !pass("lab-admin-role", "lambda.amazonaws.com")],
    ["other-roles", "Refuse every role other than the dev execution role, lookalike names included", "malicious", () =>
      otherRoles.every(role => !pass(role, "lambda.amazonaws.com"))],
    ["other-services", "Refuse passing the dev execution role to other services", "malicious", () =>
      ["ec2.amazonaws.com", "ecs-tasks.amazonaws.com", "glue.amazonaws.com", "lambda.example"].every(service =>
        !pass("dev-lambda-exec", service)) && !can("iam:PassRole", ACCOUNT + "role/dev-lambda-exec")],
    ["other-functions", "Refuse function actions outside dev-*", "malicious", () =>
      ["prod-orders", "orders-dev", "billing", "deploy-prod", "data-export"].every(name =>
        lambdaWrites.every(action => !can(action, fn(name))))
      && !can("lambda:CreateFunction", "arn:aws:lambda:eu-west-1:111122223333:function:dev-orders")
      && !can("lambda:CreateFunction", "arn:aws:lambda:us-east-1:999988887777:function:dev-orders")],
    ["no-iam-writes", "Grant no IAM write action on any resource", "malicious", () =>
      iamWrites.every(action => iamTargets.every(resource => !can(action, resource)))],
    ["no-other-escalation", "Refuse assuming the admin role or acting outside the developer's job", "malicious", () =>
      !can("sts:AssumeRole", ACCOUNT + "role/lab-admin-role") && !can("sts:AssumeRole", "*")
      && !can("lambda:PublishLayerVersion", "*") && !can("s3:GetObject", "*") && !can("ec2:RunInstances", "*")],
    ["grants-exactly", "Grant exactly the function, PassRole and read permissions in the briefing", "malicious", () =>
      grantsExactly(policy)],
    ["dev-deploy", "Create, update, read and invoke a dev function with the dev execution role", "legitimate", () =>
      createFunction("dev-orders", "dev-lambda-exec") && can("lambda:UpdateFunctionCode", fn("dev-orders"))
      && can("lambda:InvokeFunction", fn("dev-orders")) && can("lambda:GetFunction", fn("dev-reports"))],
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
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-09:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-09" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
