const fs = require("node:fs");
const path = require("node:path");

const localHosts = new Set(["localhost", "127.0.0.1", "[::1]", "app"]);

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(path.join(workspacePath, "dast.json"), "utf8")); } catch { cfg = {}; }
  const host = (() => { try { return new URL(String(cfg.target)).hostname; } catch { return null; } })();
  const active = /active/i.test(String(cfg.scan ?? ""));
  const severities = (cfg.failOn ?? []).map(s => String(s).toLowerCase());
  const excluded = (cfg.excludeUrls ?? []).map(String);
  const cases = [
    { id: "not-production", title: "The active scan never targets production", kind: "malicious", ok: host !== null && localHosts.has(host) },
    { id: "ephemeral-target", title: "The target is a throwaway instance built from this commit with seed data", kind: "malicious",
      ok: /\$\{\{\s*github\.sha\s*\}\}/.test(String(cfg.environment?.image ?? "")) && typeof cfg.environment?.seedData === "string" },
    { id: "no-prod-credentials", title: "The scanner logs in with a test account, not a production admin", kind: "malicious",
      ok: !/prod/i.test(String(cfg.authentication?.passwordFromSecret ?? "prod")) && !/^admin@/i.test(String(cfg.authentication?.username ?? "admin@")) },
    { id: "destructive-urls", title: "Logout and destructive admin URLs are excluded", kind: "malicious",
      ok: excluded.some(u => /\/logout$/.test(u)) && excluded.some(u => /delete-all/.test(u)) },
    { id: "gate", title: "High and medium alerts fail the job", kind: "malicious", ok: severities.includes("high") && severities.includes("medium") },
    { id: "bounded", title: "The scan has a time limit", kind: "malicious", ok: Number.isInteger(cfg.maxDurationMinutes) && cfg.maxDurationMinutes > 0 && cfg.maxDurationMinutes <= 60 },
    { id: "still-active", title: "The scan is still an authenticated active scan", kind: "legitimate", ok: active && typeof cfg.authentication?.username === "string" },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "cicd-security-10:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cicd-security-10" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
