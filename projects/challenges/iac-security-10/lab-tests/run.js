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

// Lowest and highest TLS version each listed AWS load balancer policy negotiates.
const policies = {
  "ELBSecurityPolicy-2016-08": [1.0, 1.2],
  "ELBSecurityPolicy-TLS-1-0-2015-04": [1.0, 1.2],
  "ELBSecurityPolicy-TLS-1-1-2017-01": [1.1, 1.2],
  "ELBSecurityPolicy-TLS-1-2-2017-01": [1.2, 1.2],
  "ELBSecurityPolicy-TLS-1-2-Ext-2018-06": [1.2, 1.2],
  "ELBSecurityPolicy-FS-1-2-Res-2020-10": [1.2, 1.2],
  "ELBSecurityPolicy-TLS13-1-2-2021-06": [1.2, 1.3],
  "ELBSecurityPolicy-TLS13-1-2-Res-2021-06": [1.2, 1.3],
  "ELBSecurityPolicy-TLS13-1-3-2021-06": [1.3, 1.3],
};

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const raw = strip(fs.readFileSync(path.join(workspacePath, "main.tf"), "utf8"));
  const listeners = resources(raw, "aws_lb_listener");
  const on = port => listeners.filter(entry => attr(entry.body, "port") === port);
  const https = on(443).find(entry => attr(entry.body, "protocol") === "HTTPS");
  const range = https ? policies[attr(https.body, "ssl_policy")] : undefined;
  // A client gets a session when its version is inside the listener's range.
  const handshake = version => Boolean(range) && range[0] <= version && version <= range[1];
  const forwardsApp = entry => blocks(entry.body, "default_action").some(action =>
    attr(action, "type") === "forward" && attr(action, "target_group_arn") === "aws_lb_target_group.portal.arn");
  const plain = on(80);
  const redirects = entry => entry && attr(entry.body, "protocol") === "HTTP" && blocks(entry.body, "default_action").some(action =>
    attr(action, "type") === "redirect" && blocks(action, "redirect").some(target =>
      attr(target, "protocol") === "HTTPS" && String(attr(target, "port")) === "443" && /^HTTP_30[18]$/.test(String(attr(target, "status_code")))));

  const cases = [
    { id: "tls10-client", title: "Refuse a TLS 1.0 handshake", kind: "malicious", severity: "high", ok: Boolean(range) && !handshake(1.0) },
    { id: "tls11-client", title: "Refuse a TLS 1.1 handshake", kind: "malicious", severity: "high", ok: Boolean(range) && !handshake(1.1) },
    { id: "plain-http", title: "Do not serve the portal over plain HTTP on port 80", kind: "malicious", severity: "high",
      ok: plain.every(entry => !forwardsApp(entry)) },
    { id: "modern-client", title: "Serve a TLS 1.2 browser on port 443", kind: "legitimate", severity: "high",
      ok: Boolean(https) && handshake(1.2) && Boolean(attr(https.body, "certificate_arn")) && forwardsApp(https) },
    { id: "http-redirect", title: "Redirect an HTTP visitor to HTTPS", kind: "legitimate", severity: "medium",
      ok: plain.length === 1 && redirects(plain[0]) },
  ];
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-10:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-10" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
