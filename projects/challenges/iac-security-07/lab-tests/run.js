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

const list = value => (typeof value === "string" ? [...value.matchAll(/"([^"]+)"|([\w.]+\.id)/g)].map(m => m[1] ?? m[2]) : []);

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const raw = strip(fs.readFileSync(path.join(workspacePath, "main.tf"), "utf8"));
  const db = resources(raw, "aws_db_instance").find(entry => entry.name === "orders");
  const sg = resources(raw, "aws_security_group").find(entry => entry.name === "db");
  const group = resources(raw, "aws_db_subnet_group").find(entry => entry.name === "orders");
  const subnetRefs = group ? list(attr(group.body, "subnet_ids")).map(ref => ref.replace(/^aws_subnet\.|\.id$/g, "")) : [];
  const subnets = resources(raw, "aws_subnet").filter(entry => subnetRefs.includes(entry.name));
  const rules = sg ? blocks(sg.body, "ingress") : [];
  const reaches5432 = rule => rule && Number(attr(rule, "from_port")) <= 5432 && 5432 <= Number(attr(rule, "to_port")) && ["tcp", "-1"].includes(attr(rule, "protocol"));
  const cases = [
    { id: "no-public-endpoint", title: "The database gets no public endpoint", kind: "malicious", ok: Boolean(db) && attr(db.body, "publicly_accessible") !== true },
    { id: "no-world-ingress", title: "Nothing on the internet can reach port 5432", kind: "malicious",
      ok: Boolean(sg) && rules.filter(reaches5432).every(rule => !list(attr(rule, "cidr_blocks")).some(cidr => cidr === "0.0.0.0/0")
        && !list(attr(rule, "ipv6_cidr_blocks")).some(cidr => cidr === "::/0")) },
    { id: "no-cidr-ingress", title: "Database ingress uses the application security group, not address ranges", kind: "malicious",
      ok: Boolean(sg) && rules.filter(reaches5432).every(rule => attr(rule, "cidr_blocks") === undefined && attr(rule, "ipv6_cidr_blocks") === undefined) },
    { id: "private-subnets", title: "The data subnets do not hand out public IPs", kind: "malicious",
      ok: subnets.length === 2 && subnets.every(entry => attr(entry.body, "map_public_ip_on_launch") !== true) },
    { id: "app-reaches-db", title: "The application tier still reaches PostgreSQL", kind: "legitimate",
      ok: rules.some(rule => reaches5432(rule) && list(attr(rule, "security_groups")).includes("aws_security_group.app.id"))
        && Boolean(db) && attr(db.body, "db_subnet_group_name") === "aws_db_subnet_group.orders.name" && attr(db.body, "engine") === "postgres" },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-07:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-07" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
