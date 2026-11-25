const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { acceptScore } = require(path.join(workspacePath, "score.cjs"));
  const examples = [
    ["below-range", "Reject a negative score", "malicious", -1, false],
    ["above-range", "Reject a score above ten", "malicious", 11, false],
    ["fractional", "Reject half points", "malicious", 2.5, false],
    ["numeric-text", "Reject numbers supplied as text", "malicious", "5", false],
    ["zero-score", "Accept zero", "legitimate", 0, true],
    ["mid-score", "Accept five", "legitimate", 5, true],
    ["max-score", "Accept ten", "legitimate", 10, true],
  ];
  const cases = examples.map(([id, title, kind, value, expected]) => ({
    id, title, kind, ok: acceptScore(value) === expected, severity: "low",
  }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "practice-scores:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};
