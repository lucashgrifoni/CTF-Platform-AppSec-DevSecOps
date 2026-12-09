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

function terraformBlock(raw) {
  const start = raw.search(/\bterraform\s*\{/);
  if (start < 0) return "";
  const open = raw.indexOf("{", start) + 1;
  return raw.slice(open, closeBrace(raw, open) - 1);
}
function backends(raw) {
  return [...terraformBlock(raw).matchAll(/backend\s+"([^"]+)"\s*\{/g)].map(match => ({ type: match[1] }));
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const raw = strip(fs.readFileSync(path.join(workspacePath, "main.tf"), "utf8"));
  const tf = terraformBlock(raw);
  const backend = backends(raw)[0];
  const s3 = backend?.type === "s3" ? blocks(tf, 'backend\\s+"s3"')[0] ?? "" : "";
  const db = resources(raw, "aws_db_instance").find(entry => entry.name === "orders");
  const variables = [...raw.matchAll(/\bvariable\s+"([^"]+)"\s*\{/g)].map(match => {
    const open = match.index + match[0].length;
    return { name: match[1], body: raw.slice(open, closeBrace(raw, open) - 1) };
  });
  const outputs = [...raw.matchAll(/\boutput\s+"([^"]+)"\s*\{/g)].map(match => {
    const open = match.index + match[0].length;
    return { name: match[1], body: raw.slice(open, closeBrace(raw, open) - 1) };
  });
  const password = db ? attr(db.body, "password") : undefined;
  const passwordVar = typeof password === "string" ? variables.find(v => `var.${v.name}` === password) : undefined;
  const cases = [
    { id: "remote-encrypted", title: "State lives in an encrypted remote backend, not on a laptop", kind: "malicious",
      ok: backend?.type === "s3" && attr(s3, "encrypt") === true && typeof attr(s3, "kms_key_id") === "string" },
    { id: "locking", title: "Two applies at once cannot corrupt the state", kind: "malicious",
      ok: backend?.type === "s3" && (attr(s3, "use_lockfile") === true || typeof attr(s3, "dynamodb_table") === "string") },
    { id: "no-default-secret", title: "No password is committed as a variable default", kind: "malicious",
      ok: !(typeof password === "string" && !password.startsWith("var.")) && !(passwordVar && /\bdefault\s*=/.test(topLevel(passwordVar.body))) },
    { id: "no-secret-output", title: "No output prints the password", kind: "malicious",
      ok: outputs.every(o => !/password/i.test(o.body) || attr(o.body, "sensitive") === true) && outputs.every(o => !/password/i.test(o.name) || attr(o.body, "sensitive") === true) },
    { id: "secret-not-in-state", title: "The password is managed outside the state, or marked sensitive", kind: "malicious",
      ok: Boolean(db) && (attr(db.body, "manage_master_user_password") === true || (passwordVar !== undefined && attr(passwordVar.body, "sensitive") === true && !/\bdefault\s*=/.test(topLevel(passwordVar.body)))) },
    { id: "database-kept", title: "The orders database keeps its identifier, engine and user", kind: "legitimate",
      ok: Boolean(db) && attr(db.body, "identifier") === "lab-orders" && attr(db.body, "engine") === "postgres" && attr(db.body, "username") === "lab_admin" },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-08:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-08" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
