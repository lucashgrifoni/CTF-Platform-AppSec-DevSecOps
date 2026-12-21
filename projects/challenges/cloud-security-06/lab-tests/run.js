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
  const policy = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "key-policy.json"), "utf8"));
  const admin = "arn:aws:iam::111122223333:role/key-admin";
  const orders = "arn:aws:iam::111122223333:role/orders-api";
  const can = (principal, action, extra = {}) => isAllowed(policy, {
    principal, action, context: { "kms:CallerAccount": principal.split(":")[4], ...extra },
  });
  const crypto = ["kms:Encrypt", "kms:Decrypt", "kms:GenerateDataKey", "kms:GenerateDataKeyWithoutPlaintext",
    "kms:GenerateDataKeyPair", "kms:GenerateDataKeyPairWithoutPlaintext", "kms:ReEncryptFrom", "kms:ReEncryptTo",
    "kms:GenerateMac", "kms:Sign"];
  const grants = ["kms:CreateGrant", "kms:RetireGrant"];
  const service = { "kms:GrantIsForAWSResource": "true" };
  const others = ["arn:aws:iam::111122223333:role/analytics", "arn:aws:iam::111122223333:user/dev",
    "arn:aws:iam::999988887777:role/orders-api", "arn:aws:iam::111122223333:root"];
  return [
    ["admin-no-crypto", "Keep the administrator from every cryptographic operation", "malicious", () =>
      crypto.every(action => !can(admin, action))],
    ["admin-no-grants", "Keep the administrator from creating grants, with or without a service", "malicious", () =>
      grants.every(action => !can(admin, action, service) && !can(admin, action))],
    ["other-principals", "Refuse key use and grants to every other identity", "malicious", () =>
      others.every(who => [...crypto, ...grants].every(action => !can(who, action) && !can(who, action, service)))],
    ["grant-without-service", "Refuse grants by the orders API unless a service creates them", "malicious", () =>
      !can(orders, "kms:CreateGrant", { "kms:GrantIsForAWSResource": "false" }) && !can(orders, "kms:CreateGrant")],
    ["app-no-administration", "Keep the orders API from deleting, disabling or re-policying the key", "malicious", () =>
      ["kms:ScheduleKeyDeletion", "kms:DisableKey", "kms:PutKeyPolicy", "kms:UpdateAlias", "kms:CreateAlias",
        "kms:DisableKeyRotation"].every(action => !can(orders, action))],
    ["only-two-roles", "Name only the two roles, with no root, account ID, service or wildcard principal", "malicious", () =>
      Array.isArray(policy.Statement) && grantsOnly(policy, [admin, orders])],
    ["orders-crypto", "Let the orders API encrypt, decrypt, re-encrypt and generate data keys", "legitimate", () =>
      ["kms:Encrypt", "kms:Decrypt", "kms:ReEncryptFrom", "kms:ReEncryptTo", "kms:GenerateDataKey",
        "kms:GenerateDataKeyWithoutPlaintext"].every(action => can(orders, action))],
    ["orders-service-grant", "Let a service create a grant for the orders API", "legitimate", () =>
      can(orders, "kms:CreateGrant", service)],
    ["admin-manages", "Let the administrator change the policy, disable and schedule deletion", "legitimate", () =>
      ["kms:PutKeyPolicy", "kms:DisableKey", "kms:EnableKeyRotation", "kms:ScheduleKeyDeletion", "kms:CancelKeyDeletion",
        "kms:DescribeKey"].every(action => can(admin, action))],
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
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-06:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-06" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
