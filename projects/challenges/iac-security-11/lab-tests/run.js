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

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const raw = strip(fs.readFileSync(path.join(workspacePath, "main.tf"), "utf8"));
  const secret = resources(raw, "aws_secretsmanager_secret").find(entry => entry.name === "payments_api");
  const rotation = resources(raw, "aws_secretsmanager_secret_rotation").find(entry => attr(entry.body, "secret_id") === "aws_secretsmanager_secret.payments_api.id");
  const days = rotation ? blocks(rotation.body, "rotation_rules").map(rule => attr(rule, "automatically_after_days"))[0] : undefined;
  const policyResource = resources(raw, "aws_secretsmanager_secret_policy").find(entry => attr(entry.body, "secret_arn") === "aws_secretsmanager_secret.payments_api.arn");
  let policy = null;
  try { policy = JSON.parse(fs.readFileSync(path.join(workspacePath, "secret-policy.json"), "utf8")); } catch { policy = null; }
  // Who may read the value: everyone with IAM permission, minus anyone an explicit Deny excludes.
  const service = "arn:aws:iam::111122223333:role/lab-payments-service";
  const intern = "arn:aws:iam::111122223333:role/lab-support-readonly";
  const deniedFor = principal => [].concat(policy?.Statement ?? []).some(s => s.Effect === "Deny"
    && [].concat(s.Action ?? []).some(a => a === "secretsmanager:GetSecretValue" || a === "secretsmanager:*" || a === "*")
    && (() => {
      const not = s.Condition?.StringNotEquals?.["aws:PrincipalArn"] ?? s.Condition?.ArnNotEquals?.["aws:PrincipalArn"];
      if (not === undefined) return s.Condition === undefined;
      return ![].concat(not).includes(principal);
    })());
  const cases = [
    { id: "rotation", title: "The API key rotates automatically at least every 30 days", kind: "malicious",
      ok: Boolean(rotation) && Number.isInteger(days) && days >= 1 && days <= 30 && typeof attr(rotation.body, "rotation_lambda_arn") === "string" },
    { id: "customer-key", title: "The secret is encrypted with the application KMS key", kind: "malicious",
      ok: Boolean(secret) && ["aws_kms_key.secrets.arn", "aws_kms_key.secrets.key_id", "aws_kms_key.secrets.id"].includes(attr(secret.body, "kms_key_id")) },
    { id: "recovery-window", title: "A deleted secret can be recovered for at least 7 days", kind: "malicious",
      ok: Boolean(secret) && (attr(secret.body, "recovery_window_in_days") === undefined || attr(secret.body, "recovery_window_in_days") >= 7) },
    { id: "other-role-denied", title: "Another role in the account cannot read the value", kind: "malicious",
      ok: Boolean(policyResource) && policy !== null && deniedFor(intern) },
    { id: "service-reads", title: "The payments service can still read the key", kind: "legitimate",
      ok: Boolean(secret) && attr(secret.body, "name") === "lab/payments/api-key" && policy !== null && !deniedFor(service) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-11:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-11" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
