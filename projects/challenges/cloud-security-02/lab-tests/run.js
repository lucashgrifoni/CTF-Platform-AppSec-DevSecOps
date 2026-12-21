const fs = require("node:fs");
const path = require("node:path");

// A small, fictional policy evaluator: explicit Deny wins, then any matching Allow grants.
// The request context carries the global keys a real service would set. Condition keys are
// case-insensitive. An operator the simulator does not model is treated as holding in an
// Allow and as not holding in a Deny, so an unmodelled condition never hides a grant.
function list(value) { return value === undefined ? [] : Array.isArray(value) ? value : [value]; }
function glob(pattern, value, ignoreCase) {
  const source = String(pattern).split("").map(ch => ch === "*" ? ".*" : ch === "?" ? "."
    : ch.replace(/[.+^${}()|[\]\\]/g, "\\$&")).join("");
  return new RegExp("^" + source + "$", ignoreCase ? "i" : "").test(String(value));
}
function normalizePrincipal(entry) {
  return typeof entry === "string" && /^\d{12}$/.test(entry) ? "arn:aws:iam::" + entry + ":root" : entry;
}
function principalMatches(principal, caller) {
  if (principal === "*") return true;
  if (!principal || typeof principal !== "object") return false;
  return list(principal.AWS).map(normalizePrincipal).some(arn => arn === "*" || arn === caller
    || (typeof arn === "string" && arn.endsWith(":root") && caller.startsWith(arn.slice(0, -"root".length))));
}
const POSITIVE = {
  StringEquals: (a, v) => a === v, StringEqualsIgnoreCase: (a, v) => a.toLowerCase() === v.toLowerCase(),
  StringLike: (a, v) => glob(v, a, false), ArnEquals: (a, v) => a === v, ArnLike: (a, v) => glob(v, a, false),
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
function requestContext(principal, extra) {
  const account = principal.split(":")[4] || "";
  return { "aws:PrincipalArn": principal, "aws:PrincipalAccount": account, "aws:SecureTransport": "true", ...extra };
}
function isAllowed(policy, request) {
  const statements = list(policy && policy.Statement);
  const context = requestContext(request.principal, request.context || {});
  const applies = statement => !("NotPrincipal" in statement) && !("NotAction" in statement)
    && principalMatches(statement.Principal, request.principal)
    && list(statement.Action).some(action => glob(action, request.action, true))
    && conditionsHold(statement.Condition, context, statement.Effect);
  if (statements.some(statement => statement.Effect === "Deny" && applies(statement))) return false;
  return statements.some(statement => statement.Effect === "Allow" && applies(statement));
}
// Every principal an Allow statement names, in any form, with account IDs written as roots.
function grantedPrincipals(policy) {
  const names = new Set();
  for (const statement of list(policy && policy.Statement)) {
    if (statement.Effect !== "Allow") continue;
    if ("NotPrincipal" in statement || "NotAction" in statement) names.add("NotPrincipal/NotAction");
    const principal = statement.Principal;
    if (principal === undefined) continue;
    if (!principal || typeof principal !== "object") { names.add(String(principal)); continue; }
    for (const [type, values] of Object.entries(principal)) {
      for (const value of list(values)) names.add(type === "AWS" ? normalizePrincipal(value) : type + ":" + value);
    }
  }
  return names;
}
function grantsOnly(policy, allowed) {
  const names = grantedPrincipals(policy);
  return names.size > 0 && [...names].every(name => allowed.includes(name));
}

function examples(workspacePath) {
  const policy = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "trust-policy.json"), "utf8"));
  const runner = "arn:aws:iam::111122223333:role/lab-ci-runner";
  const assume = (principal, action = "sts:AssumeRole") => isAllowed(policy, { principal, action });
  const allowActions = list(policy.Statement).filter(s => s.Effect === "Allow").flatMap(s => list(s.Action));
  return [
    ["other-account", "Refuse callers from other accounts", "malicious", () =>
      !assume("arn:aws:iam::999988887777:role/visitor") && !assume("arn:aws:iam::123456789012:root")],
    ["same-account-identities", "Refuse other roles and users in the same account", "malicious", () =>
      !assume("arn:aws:iam::111122223333:role/lab-reporting") && !assume("arn:aws:iam::111122223333:user/dev")
      && !assume("arn:aws:iam::111122223333:role/lab-ci-runner-old")],
    ["anonymous", "Refuse an anonymous caller", "malicious", () => !assume("anonymous")],
    ["only-the-runner", "Name only the runner role, with no root, account ID, service, federated or wildcard principal", "malicious", () =>
      Array.isArray(policy.Statement) && grantsOnly(policy, [runner])],
    ["only-assume-role", "Allow no action other than sts:AssumeRole", "malicious", () =>
      allowActions.length > 0 && allowActions.every(action => String(action).toLowerCase() === "sts:assumerole")],
    ["ci-runner", "Let the CI runner role assume the deploy role", "legitimate", () => assume(runner)],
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
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-02:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-02" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
