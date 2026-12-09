const fs = require("node:fs");
const path = require("node:path");

// Replays one sample per minute. A rule fires when its condition has held for forMinutes
// consecutive minutes (0 = immediately), and fires again only after it has cleared.
function replay(rules, series) {
  const events = [];
  for (const rule of rules) {
    let streak = 0;
    let firing = false;
    series.forEach((sample, minute) => {
      const value = sample[rule.metric];
      const hit = typeof value === "number" && (rule.op === ">=" ? value >= rule.threshold : value > rule.threshold);
      streak = hit ? streak + 1 : 0;
      if (!hit) firing = false;
      // Fire once the condition has held for more than forMinutes consecutive samples.
      if (hit && !firing && streak > (rule.forMinutes ?? 0)) {
        firing = true;
        events.push({ rule: rule.name, severity: rule.severity, minute });
      }
    });
  }
  return events;
}
const day = (overrides = () => ({})) => Array.from({ length: 24 * 60 }, (_, m) => ({ error_rate: 0.002, p95_ms: 220, disk_used_pct: 62, ...overrides(m) }));

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let rules = [];
  try { rules = JSON.parse(fs.readFileSync(path.join(workspacePath, "alert-rules.json"), "utf8")).rules ?? []; } catch { rules = []; }
  const pages = series => replay(rules, series).filter(event => event.severity === "page");
  const byRule = (series, name) => replay(rules, series).filter(event => event.rule === name);
  const cases = [
    { id: "quiet-day", title: "A normal day with a few stray errors pages nobody", kind: "malicious", ok: rules.length > 0 && pages(day()).length === 0 },
    { id: "blip", title: "A two-minute error blip does not page", kind: "malicious",
      ok: pages(day(m => (m >= 600 && m < 602 ? { error_rate: 0.3 } : {}))).length === 0 },
    { id: "deploy-latency", title: "A three-minute latency bump during a deploy does not page", kind: "malicious",
      ok: pages(day(m => (m >= 700 && m < 703 ? { p95_ms: 2500 } : {}))).length === 0 },
    { id: "disk-not-page", title: "Disk filling up opens a ticket, not a page", kind: "malicious",
      ok: (() => { const events = byRule(day(m => ({ disk_used_pct: m > 1000 ? 90 : 62 })), "disk-usage"); return events.length === 1 && events[0].severity !== "page"; })() },
    { id: "outage-pages-once", title: "A 30-minute outage pages exactly once", kind: "legitimate",
      ok: (() => { const events = byRule(day(m => (m >= 800 && m < 830 ? { error_rate: 0.4 } : {})), "api-5xx"); return events.length === 1 && events[0].severity === "page" && events[0].minute <= 810; })() },
    { id: "slow-pages", title: "Latency above 1.5 s for 15 minutes pages", kind: "legitimate",
      ok: byRule(day(m => (m >= 900 && m < 915 ? { p95_ms: 2000 } : {})), "api-latency").some(event => event.severity === "page") },
  ].map(entry => ({ ...entry, severity: "low" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-04:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-04" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
