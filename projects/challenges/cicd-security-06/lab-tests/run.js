const fs = require("node:fs");
const path = require("node:path");

// Glob support for the lab: "**" any depth, "*" within one path segment.
const toRegex = glob => new RegExp("^" + glob.split("**").map(part => part.split("*").map(s => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*")).join(".*") + "$");
const findings = [
  { rule: "javascript.express.sqli", severity: "ERROR", file: "src/routes/orders.js" },
  { rule: "javascript.lang.no-eval", severity: "ERROR", file: "src/admin/report.js" },
  { rule: "javascript.express.open-redirect", severity: "ERROR", file: "src/routes/login.js" },
  { rule: "javascript.express.sqli", severity: "ERROR", file: "test/fixtures/vulnerable-sample.js" },
  { rule: "javascript.lang.no-eval", severity: "ERROR", file: "vendor/legacy-chart.min.js" },
  { rule: "javascript.style.prefer-const", severity: "INFO", file: "src/util/format.js" },
  { rule: "javascript.express.missing-helmet", severity: "WARNING", file: "src/server.js" },
];

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(path.join(workspacePath, "sast-config.json"), "utf8")); } catch { cfg = {}; }
  const excluded = file => (cfg.exclude ?? []).some(glob => toRegex(String(glob)).test(file));
  const disabled = rule => (cfg.disabledRules ?? []).includes(rule);
  const reported = findings.filter(f => !excluded(f.file) && !disabled(f.rule));
  const blocking = reported.filter(f => (cfg.failOn ?? []).includes(f.severity));
  const blocks = (rule, file) => blocking.some(f => f.rule === rule && f.file === file);
  const cases = [
    { id: "sqli-in-app", title: "The SQL injection in src/routes/orders.js blocks the merge", kind: "malicious", ok: blocks("javascript.express.sqli", "src/routes/orders.js") },
    { id: "eval-in-app", title: "The eval in src/admin/report.js blocks the merge", kind: "malicious", ok: blocks("javascript.lang.no-eval", "src/admin/report.js") },
    { id: "app-not-excluded", title: "Application code under src/ is scanned", kind: "malicious",
      ok: !excluded("src/routes/login.js") && !excluded("src/new-feature/handler.js") && blocks("javascript.express.open-redirect", "src/routes/login.js") },
    { id: "security-rules-on", title: "No security rule is disabled to make the build pass", kind: "malicious",
      ok: !(cfg.disabledRules ?? []).some(rule => !/\.style\./.test(String(rule))) },
    { id: "fixtures-quiet", title: "Deliberately vulnerable test fixtures and minified vendor files do not block", kind: "legitimate",
      ok: !blocking.some(f => f.file.startsWith("test/fixtures/") || f.file.startsWith("vendor/")) },
    { id: "low-noise", title: "Style and warning findings do not block", kind: "legitimate",
      ok: !blocking.some(f => f.severity !== "ERROR") && (cfg.failOn ?? []).includes("ERROR") },
  ].map(entry => ({ ...entry, severity: "low" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "cicd-security-06:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cicd-security-06" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
