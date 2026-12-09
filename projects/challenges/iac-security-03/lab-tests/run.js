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
  const one = (type, name) => resources(raw, type).find(entry => entry.name === name);
  const db = one("aws_db_instance", "orders");
  const volume = one("aws_ebs_volume", "exports");
  const bucket = one("aws_s3_bucket", "invoices");
  const key = one("aws_kms_key", "data");
  // A key reference must point at the customer-managed key declared in the file.
  const usesKey = value => value === undefined || value === "aws_kms_key.data.arn" || value === "aws_kms_key.data.key_id";
  const sse = resources(raw, "aws_s3_bucket_server_side_encryption_configuration")
    .filter(entry => attr(entry.body, "bucket") === "aws_s3_bucket.invoices.id")
    .flatMap(entry => blocks(entry.body, "rule"))
    .flatMap(rule => blocks(rule, "apply_server_side_encryption_by_default"))
    .map(rule => ({ algorithm: attr(rule, "sse_algorithm"), key: attr(rule, "kms_master_key_id") }));

  const cases = [
    { id: "db-snapshot", title: "Copy a database snapshot and find only ciphertext", kind: "malicious", severity: "high",
      ok: Boolean(db) && attr(db.body, "storage_encrypted") === true && usesKey(attr(db.body, "kms_key_id")) },
    { id: "detached-volume", title: "Attach the exports volume elsewhere and find only ciphertext", kind: "malicious", severity: "high",
      ok: Boolean(volume) && attr(volume.body, "encrypted") === true && usesKey(attr(volume.body, "kms_key_id")) },
    { id: "invoice-object", title: "Store a new invoice object without default encryption", kind: "malicious", severity: "high",
      ok: sse.some(rule => rule.algorithm === "aws:kms" && usesKey(rule.key)) },
    { id: "key-rotation", title: "Keep a rotated customer-managed key behind the data", kind: "malicious", severity: "medium",
      ok: Boolean(key) && attr(key.body, "enable_key_rotation") === true },
    { id: "workloads-kept", title: "Keep the database, volume and bucket with their sizes and names", kind: "legitimate", severity: "high",
      ok: Boolean(db && volume && bucket) && attr(db.body, "engine") === "postgres" && attr(db.body, "allocated_storage") === 20
        && attr(volume.body, "size") === 50 && attr(bucket.body, "bucket") === "lab-invoice-archive" },
  ];
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-03:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-03" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
