const path = require("node:path");

const lock = packages => ({ lockfileVersion: 3, packages: { "": {}, ...packages } });
const services = [
  { name: "checkout", lock: lock({ "node_modules/lab-colorize": { version: "4.2.1" } }) },
  { name: "invoices", lock: lock({ "node_modules/lab-logger": { version: "2.0.0" }, "node_modules/lab-logger/node_modules/lab-colorize": { version: "4.2.2" } }) },
  { name: "search", lock: lock({ "node_modules/lab-colorize": { version: "4.10.0" } }) },
  { name: "auth", lock: lock({ "node_modules/@labcorp/ui": { version: "1.0.0" }, "node_modules/@labcorp/ui/node_modules/lab-colorize": { version: "4.2.3" } }) },
  { name: "reports", lock: lock({ "node_modules/lab-colorize": { version: "4.2.0-beta.1" } }) },
  { name: "admin", lock: lock({ "node_modules/lab-colorize": { version: "3.9.9" } }) },
  { name: "mailer", lock: lock({ "node_modules/lab-colorizer": { version: "4.2.1" } }) },
];
const advisory = { package: "lab-colorize", affected: ">=4.2.0 <4.2.3 || 5.0.0", fixed: "4.2.3" };

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { affectedServices } = require(path.join(workspacePath, "triage.cjs"));
  let hits = null;
  try { hits = affectedServices(advisory, JSON.parse(JSON.stringify(services))); } catch { hits = null; }
  const names = new Set((hits ?? []).map(h => h.service));
  const cases = [
    { id: "direct", title: "checkout (4.2.1, direct) is affected", kind: "malicious", ok: names.has("checkout") },
    { id: "transitive", title: "invoices (4.2.2, nested under lab-logger) is affected", kind: "malicious",
      ok: names.has("invoices") && (hits ?? []).some(h => h.service === "invoices" && h.path === "node_modules/lab-logger/node_modules/lab-colorize") },
    { id: "no-text-match", title: "search (4.10.0) is not reported just because the text contains 4.2", kind: "malicious", ok: Array.isArray(hits) && !names.has("search") },
    { id: "fixed-version", title: "auth (4.2.3, the fixed version) is not reported", kind: "malicious", ok: Array.isArray(hits) && !names.has("auth") },
    { id: "prerelease", title: "reports (4.2.0-beta.1, before 4.2.0) is not reported", kind: "malicious", ok: Array.isArray(hits) && !names.has("reports") },
    { id: "lookalike-name", title: "mailer, which uses lab-colorizer, is not confused with lab-colorize", kind: "legitimate", ok: Array.isArray(hits) && !names.has("mailer") },
    { id: "exact-list", title: "Exactly checkout and invoices are reported", kind: "legitimate",
      ok: Array.isArray(hits) && names.size === 2 && !names.has("admin") },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-12:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-12" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
