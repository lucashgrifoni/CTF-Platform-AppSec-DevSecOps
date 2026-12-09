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

const publicAcls = new Set(["public-read", "public-read-write", "authenticated-read"]);

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const raw = strip(fs.readFileSync(path.join(workspacePath, "main.tf"), "utf8"));
  const bucket = resources(raw, "aws_s3_bucket").find(entry => entry.name === "reports");
  const targets = entry => attr(entry.body, "bucket") === "aws_s3_bucket.reports.id";
  const guard = resources(raw, "aws_s3_bucket_public_access_block").find(targets);
  const flag = key => Boolean(guard) && attr(guard.body, key) === true;
  const acls = resources(raw, "aws_s3_bucket_acl").filter(targets).map(entry => attr(entry.body, "acl"));
  const ownership = resources(raw, "aws_s3_bucket_ownership_controls").filter(targets)
    .flatMap(entry => blocks(entry.body, "rule")).map(rule => attr(rule, "object_ownership"));
  // ACLs are only honored when ownership is not enforced and the guard does not ignore them.
  const aclsApply = !ownership.includes("BucketOwnerEnforced") && !flag("ignore_public_acls");

  const cases = [
    { id: "anonymous-read", title: "Deny an anonymous GET of a report object", kind: "malicious", severity: "high",
      ok: !(aclsApply && acls.some(acl => publicAcls.has(acl))) },
    { id: "new-public-acl", title: "Reject a new upload that carries a public-read ACL", kind: "malicious", severity: "high",
      ok: flag("block_public_acls") || ownership.includes("BucketOwnerEnforced") },
    { id: "public-policy", title: "Reject a bucket policy that grants Principal \"*\"", kind: "malicious", severity: "high",
      ok: flag("block_public_policy") },
    { id: "cross-account-public", title: "Deny anonymous access through an already public policy", kind: "malicious", severity: "high",
      ok: flag("restrict_public_buckets") },
    { id: "bucket-kept", title: "Keep the reports bucket and its name", kind: "legitimate", severity: "high",
      ok: Boolean(bucket) && attr(bucket.body, "bucket") === "lab-quarterly-reports" },
  ];
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-01:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-01" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
