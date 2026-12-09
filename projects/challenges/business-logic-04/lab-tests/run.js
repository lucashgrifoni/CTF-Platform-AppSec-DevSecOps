const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createLimiter } = require(path.join(workspacePath, "limiter.cjs"));
  const start = Date.UTC(2026, 11, 9, 14, 0, 0);
  function scenario(run) {
    try { return run(createLimiter()); } catch { return false; }
  }
  const count = (limiter, user, times) => times.filter(time => limiter.allow(user, time)).length;
  const cases = [
    { id: "sixth-in-minute", title: "The sixth export within one minute is refused", kind: "malicious",
      ok: scenario(l => count(l, "ana", [0, 1, 2, 3, 4, 5].map(i => start + i * 1000)) === 5) },
    { id: "boundary-burst", title: "Ten exports around a minute boundary: only five pass in any 60 seconds", kind: "malicious",
      ok: scenario(l => {
        const edge = start + 59_000;
        const times = [0, 1, 2, 3, 4].map(i => edge + i * 100).concat([0, 1, 2, 3, 4].map(i => edge + 1_500 + i * 100));
        return count(l, "ana", times) === 5;
      }) },
    { id: "daily-cap", title: "The 101st export in one day is refused even when paced", kind: "malicious",
      ok: scenario(l => count(l, "ana", Array.from({ length: 101 }, (_, i) => start + i * 61_000)) === 100) },
    { id: "denied-not-counted-forever", title: "Hammering while blocked does not unlock more exports", kind: "malicious",
      ok: scenario(l => count(l, "ana", Array.from({ length: 50 }, (_, i) => start + i * 200)) === 5) },
    { id: "per-user", title: "Two users each get their own five exports", kind: "legitimate",
      ok: scenario(l => count(l, "ana", [0, 1, 2, 3, 4].map(i => start + i)) === 5 && count(l, "bia", [0, 1, 2, 3, 4].map(i => start + i)) === 5) },
    { id: "recovers", title: "A user who waits a minute can export again", kind: "legitimate",
      ok: scenario(l => count(l, "ana", [0, 1, 2, 3, 4].map(i => start + i * 1000)) === 5 && l.allow("ana", start + 65_000)) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-04:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-04" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
