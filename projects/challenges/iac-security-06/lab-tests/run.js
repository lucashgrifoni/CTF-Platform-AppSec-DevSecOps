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
  const trail = resources(raw, "aws_cloudtrail").find(entry => entry.name === "main");
  const get = key => (trail ? attr(trail.body, key) : undefined);
  const recording = get("enable_logging") !== false; // the provider default is true
  const cases = [
    { id: "trail-on", title: "The trail is recording", kind: "malicious", ok: Boolean(trail) && recording },
    { id: "other-region", title: "An instance launched in another region is recorded", kind: "malicious",
      ok: Boolean(trail) && recording && get("is_multi_region_trail") === true },
    { id: "iam-change", title: "An IAM user created (a global service) is recorded", kind: "malicious",
      ok: Boolean(trail) && recording && get("include_global_service_events") !== false },
    { id: "tampered-file", title: "An edited or deleted log file can be detected", kind: "malicious", ok: get("enable_log_file_validation") === true },
    { id: "encrypted", title: "Log files are encrypted with the audit KMS key", kind: "malicious",
      ok: ["aws_kms_key.audit.arn", "aws_kms_key.audit.key_id"].includes(get("kms_key_id")) },
    { id: "destination", title: "The trail keeps its name and writes to lab-audit-logs", kind: "legitimate",
      ok: get("name") === "lab-trail" && get("s3_bucket_name") === "aws_s3_bucket.audit.id"
        && resources(raw, "aws_s3_bucket").some(entry => entry.name === "audit" && attr(entry.body, "bucket") === "lab-audit-logs") },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-06:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-06" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
