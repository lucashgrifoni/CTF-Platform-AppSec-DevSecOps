const fs = require("node:fs");
const path = require("node:path");

// Minimal Terraform reader for the lab: literal values only, no modules or variables.
function strip(raw) {
  return raw.replace(/\/\*[\s\S]*?\*\/|(?:#|\/\/)[^\n]*/g, "");
}
function closeBrace(raw, start) {
  let depth = 1;
  let i = start;
  for (; i < raw.length && depth; i++) {
    if (raw[i] === "{") depth++;
    else if (raw[i] === "}") depth--;
  }
  return i;
}
function resources(raw, type) {
  const found = [];
  const re = new RegExp(String.raw`\bresource\s+"${type}"\s+"([^"]+)"\s*\{`, "g");
  let match;
  while ((match = re.exec(raw))) {
    const end = closeBrace(raw, re.lastIndex);
    found.push({ name: match[1], body: raw.slice(re.lastIndex, end - 1) });
  }
  return found;
}
function blocks(body, name) {
  const found = [];
  const re = new RegExp(String.raw`(^|\n)\s*${name}\s*\{`, "g");
  let match;
  while ((match = re.exec(body))) {
    const end = closeBrace(body, re.lastIndex);
    found.push(body.slice(re.lastIndex, end - 1));
  }
  return found;
}
function topLevel(body) {
  let out = "";
  let depth = 0;
  for (const ch of body) {
    if (ch === "{") depth++;
    if (depth === 0) out += ch;
    if (ch === "}") depth--;
  }
  return out;
}
function attr(body, key) {
  const match = topLevel(body).match(new RegExp(String.raw`^\s*${key}\s*=\s*(.+?)\s*$`, "m"));
  if (!match) return undefined;
  const value = match[1];
  if (value === "true") return true;
  if (value === "false") return false;
  const text = value.match(/^"([^"]*)"$/);
  if (text) return text[1];
  const number = Number(value);
  return Number.isNaN(number) ? value : number;
}

// Trust-policy evaluation for sts:AssumeRole with the conditions the lab supports.
function canAssume(trust, caller) {
  const statements = [].concat(trust?.Statement ?? []);
  const principals = s => [].concat(s.Principal === "*" ? "*" : s.Principal?.AWS ?? []);
  const actionOk = s => [].concat(s.Action ?? []).some(a => a === "sts:AssumeRole" || a === "sts:*" || a === "*");
  const conditionOk = s => {
    const c = s.Condition ?? {};
    for (const [op, block] of Object.entries(c)) {
      for (const [key, expected] of Object.entries(block)) {
        const value = { "aws:MultiFactorAuthPresent": String(caller.mfa), "aws:MultiFactorAuthAge": caller.mfaAge, "aws:SourceAccount": caller.account }[key];
        const list = [].concat(expected).map(String);
        if (op === "Bool" && !list.includes(String(value))) return false;
        if (op === "NumericLessThan" && !(value !== undefined && Number(value) < Number(list[0]))) return false;
        if (op === "NumericLessThanEquals" && !(value !== undefined && Number(value) <= Number(list[0]))) return false;
        if (!["Bool", "NumericLessThan", "NumericLessThanEquals"].includes(op)) return false;
      }
    }
    return true;
  };
  const matches = s => actionOk(s) && principals(s).some(p => p === "*" || p === caller.arn || p === `arn:aws:iam::${caller.account}:root` && caller.sameAccountRootTrust) && conditionOk(s);
  if (statements.some(s => s.Effect === "Deny" && matches(s))) return false;
  return statements.some(s => s.Effect === "Allow" && matches(s));
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const raw = strip(fs.readFileSync(path.join(workspacePath, "main.tf"), "utf8"));
  let trust = null;
  try { trust = JSON.parse(fs.readFileSync(path.join(workspacePath, "breakglass-trust.json"), "utf8")); } catch { trust = null; }
  const role = resources(raw, "aws_iam_role").find(entry => entry.name === "breakglass");
  const admin = resources(raw, "aws_iam_role_policy_attachment").some(entry => attr(entry.body, "role") === "aws_iam_role.breakglass.name"
    && attr(entry.body, "policy_arn") === "arn:aws:iam::aws:policy/AdministratorAccess");
  const alertRule = resources(raw, "aws_cloudwatch_event_rule").find(entry => /AssumeRole/.test(entry.body) && /lab-breakglass/.test(entry.body));
  const alertTarget = alertRule && resources(raw, "aws_cloudwatch_event_target").some(entry => attr(entry.body, "rule") === `aws_cloudwatch_event_rule.${alertRule.name}.name`);
  const ana = { arn: "arn:aws:iam::111122223333:user/breakglass-ana", account: "111122223333" };
  const assume = caller => trust !== null && canAssume(trust, caller);
  const cases = [
    { id: "no-mfa", title: "A breakglass user without MFA cannot assume the role", kind: "malicious", ok: !assume({ ...ana, mfa: false }) },
    { id: "stale-mfa", title: "An MFA login older than 15 minutes cannot assume the role", kind: "malicious", ok: !assume({ ...ana, mfa: true, mfaAge: 7200 }) },
    { id: "other-account", title: "A principal from another account cannot assume the role", kind: "malicious",
      ok: !assume({ arn: "arn:aws:iam::999988887777:user/attacker", account: "999988887777", mfa: true, mfaAge: 60 }) },
    { id: "other-user", title: "Another user in the account cannot assume the role", kind: "malicious",
      ok: !assume({ arn: "arn:aws:iam::111122223333:user/dev-carl", account: "111122223333", mfa: true, mfaAge: 60 }) },
    { id: "short-session", title: "A breakglass session lasts at most one hour", kind: "malicious",
      ok: Boolean(role) && Number(attr(role.body, "max_session_duration") ?? 3600) <= 3600 },
    { id: "alert", title: "Assuming the role pages the security team", kind: "malicious", ok: Boolean(alertTarget) },
    { id: "emergency-works", title: "A named breakglass user with fresh MFA gets admin access", kind: "legitimate",
      ok: assume({ ...ana, mfa: true, mfaAge: 60 }) && admin && Boolean(role) && attr(role.body, "name") === "lab-breakglass" },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-12:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-12" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
