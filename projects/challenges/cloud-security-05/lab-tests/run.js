const fs = require("node:fs");
const path = require("node:path");

const APP = "https://app.lab.test";

// A pattern matches exactly, or with a single `*` standing for any run of characters.
function globMatch(pattern, value) {
  if (typeof pattern !== "string" || typeof value !== "string") return false;
  const parts = pattern.split("*");
  if (parts.length === 1) return pattern === value;
  if (parts.length !== 2) return false;
  const [head, tail] = parts;
  return value.length >= head.length + tail.length && value.startsWith(head) && value.endsWith(tail);
}

// Simulated preflight: the first matching rule wins and the caller's origin is reflected.
function preflight(rules, { origin, method, headers }) {
  for (const rule of rules) {
    const originOk = rule.AllowedOrigins.some(entry => globMatch(entry, origin));
    const methodOk = rule.AllowedMethods.includes(method);
    const headersOk = headers.every(header =>
      rule.AllowedHeaders.some(entry => globMatch(String(entry).toLowerCase(), header.toLowerCase())));
    if (originOk && methodOk && headersOk) {
      return { allowed: true, allowOrigin: origin, credentials: rule.AllowCredentials === true };
    }
  }
  return { allowed: false };
}

function loadRules(workspacePath) {
  const rules = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "bucket-cors.json"), "utf8"));
  const list = value => Array.isArray(value) && value.every(item => typeof item === "string");
  const valid = Array.isArray(rules) && rules.length > 0 && rules.every(rule =>
    rule && typeof rule === "object" && list(rule.AllowedOrigins) && list(rule.AllowedMethods)
    && list(rule.AllowedHeaders) && typeof rule.AllowCredentials === "boolean"
    && typeof rule.MaxAgeSeconds === "number" && rule.MaxAgeSeconds >= 0);
  if (!valid) throw new Error("bucket-cors.json does not follow the rule format");
  return rules;
}

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  let rules = null;
  try {
    rules = loadRules(workspacePath);
  } catch {
    // Every case below fails when the configuration cannot be read.
  }
  const denied = request => preflight(rules, request).allowed === false;
  const allowedWithCookies = request => {
    const result = preflight(rules, request);
    return result.allowed === true && result.allowOrigin === APP && result.credentials === true;
  };
  const examples = [
    ["lookalike-origin", "Deny a lookalike origin that starts with the app's name", "malicious", () =>
      denied({ origin: "https://app.lab.test.evil.example", method: "GET", headers: ["Content-Type"] })],
    ["plain-http", "Deny the app's host over plain HTTP", "malicious", () =>
      denied({ origin: "http://app.lab.test", method: "GET", headers: ["Content-Type"] })],
    ["null-origin", "Deny the null origin used by sandboxed pages and local files", "malicious", () =>
      denied({ origin: "null", method: "GET", headers: [] })],
    ["other-sites", "Deny unrelated sites and a differently cased app origin", "malicious", () =>
      ["https://evil.example", "http://localhost:3000", "https://lab.test", "https://APP.lab.test"]
        .every(origin => denied({ origin, method: "GET", headers: [] }))],
    ["other-methods", "Deny every method other than GET and PUT from the app", "malicious", () =>
      ["DELETE", "POST", "PATCH", "HEAD", "OPTIONS", "put", "get"].every(method =>
        denied({ origin: APP, method, headers: [] }) && denied({ origin: APP, method, headers: ["Content-Type"] }))],
    ["extra-headers", "Deny request headers the app never sends", "malicious", () =>
      [["Content-Type", "X-Amz-Acl"], ["Authorization"], ["Content-MD5"], ["Content-Encoding"],
        ["Content-Type", "X-Amz-Meta-Owner"], ["X-Requested-With"]].every(headers =>
        denied({ origin: APP, method: "PUT", headers }) && denied({ origin: APP, method: "GET", headers })
        && denied({ origin: APP, method: "POST", headers }))],
    ["app-headers-only", "Every listed header is exactly Content-Type", "malicious", () =>
      rules.every(rule => rule.AllowedHeaders.every(entry => entry.toLowerCase() === "content-type"))],
    ["no-wildcard-origin", "No rule lists an origin containing *", "malicious", () =>
      rules.every(rule => rule.AllowedOrigins.every(entry => !entry.includes("*")))],
    ["app-origin-only", "Every listed origin is exactly the web app", "malicious", () =>
      rules.every(rule => rule.AllowedOrigins.every(entry => entry === APP))],
    ["app-get-put", "Allow GET and PUT from the app with Content-Type and cookies", "legitimate", () =>
      allowedWithCookies({ origin: APP, method: "GET", headers: ["Content-Type"] })
      && allowedWithCookies({ origin: APP, method: "PUT", headers: ["Content-Type"] })
      && allowedWithCookies({ origin: APP, method: "PUT", headers: ["content-type"] })],
  ];

  const cases = [];
  for (const [id, title, kind, check] of examples) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a denial or a legitimate request.
    }
    cases.push({ id, title, kind, ok, severity: "medium" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-05:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-05" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
