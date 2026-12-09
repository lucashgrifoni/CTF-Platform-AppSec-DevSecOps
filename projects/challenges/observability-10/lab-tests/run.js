const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { timeline } = require(path.join(workspacePath, "timeline.cjs"));
  const sources = {
    vpn: [
      { time: "2026-12-09 11:02:13 -03:00", user: "carl", session: "s-77", action: "vpn connect from 198.51.100.66" },
      { time: "2026-12-09 11:31:40 -03:00", user: "carl", session: "s-77", action: "vpn disconnect" },
      { time: "2026-12-09 11:05:00 -03:00", user: "dana", session: "s-12", action: "vpn connect" },
    ],
    app: [
      { ts: Date.UTC(2026, 11, 9, 14, 4, 30), user: "carl", session: "s-77", action: "login admin console" },
      { ts: Date.UTC(2026, 11, 9, 14, 20, 5), user: "carl", session: "s-77", action: "export customers" },
      { ts: Date.UTC(2026, 11, 9, 14, 3, 0), user: "dana", session: "s-12", action: "login" },
    ],
    db: [
      { timestamp: "2026-12-09T14:05:02Z", user: "carl", session: "s-77", statement: "SELECT * FROM customers" },
      { timestamp: "2026-12-09T14:30:59Z", user: "carl", session: "s-77", statement: "DROP TABLE audit_events" },
    ],
  };
  let result = null;
  try { result = timeline(JSON.parse(JSON.stringify(sources)), "s-77"); } catch { result = null; }
  const actions = Array.isArray(result) ? result.map(e => e.action) : [];
  const expected = ["vpn connect from 198.51.100.66", "login admin console", "SELECT * FROM customers", "export customers", "DROP TABLE audit_events", "vpn disconnect"];
  const before = (a, b) => actions.indexOf(a) >= 0 && actions.indexOf(b) >= 0 && actions.indexOf(a) < actions.indexOf(b);
  const cases = [
    { id: "time-zone", title: "The VPN connect (11:02 at -03:00) comes before the app login (14:04 UTC)", kind: "malicious",
      ok: before("vpn connect from 198.51.100.66", "login admin console") },
    { id: "epoch-vs-iso", title: "The 14:20 export comes before the 14:30 DROP TABLE", kind: "malicious",
      ok: before("export customers", "DROP TABLE audit_events") },
    { id: "drop-before-disconnect", title: "The DROP TABLE (14:30:59 UTC) comes before the VPN disconnect (14:31:40 UTC)", kind: "malicious",
      ok: before("DROP TABLE audit_events", "vpn disconnect") },
    { id: "other-session", title: "Events from another session are not mixed in", kind: "malicious",
      ok: Array.isArray(result) && !actions.includes("login") && !actions.includes("vpn connect") },
    { id: "full-story", title: "All six events of the session appear in order, with UTC ISO timestamps", kind: "legitimate",
      ok: JSON.stringify(actions) === JSON.stringify(expected) && result.every(e => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(e.at))
        && result[0].at.startsWith("2026-12-09T14:02:13") },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-10:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-10" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
