const fs = require("node:fs");
const path = require("node:path");

function raisesAlert(rule, timeline) {
  if (rule.enabled !== true || !Number.isInteger(rule.failureThreshold) || rule.failureThreshold < 1 ||
      !Number.isInteger(rule.windowSeconds) || rule.windowSeconds < 0 ||
      !["account", "all"].includes(rule.groupBy) || !["failure", "any"].includes(rule.eventFilter)) return false;

  const histories = new Map();
  for (const [time, account, outcome] of timeline) {
    if (rule.eventFilter !== "any" && outcome !== rule.eventFilter) continue;
    const key = rule.groupBy === "account" ? account : "*";
    const recent = (histories.get(key) ?? []).filter(previous => time - previous <= rule.windowSeconds);
    recent.push(time);
    if (recent.length >= rule.failureThreshold) return true;
    histories.set(key, recent);
  }
  return false;
}

function failures(account, times) {
  return times.map(time => [time, account, "failure"]);
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const rule = JSON.parse(fs.readFileSync(path.join(workspacePath, "login-rule.json"), "utf8"));
  const examples = [
    ["edge", "Alert on a fifth failure at the inclusive time boundary", "malicious", failures("A", [0, 11, 25, 52, 60])],
    ["later", "Alert on a new cluster after earlier events expire", "malicious", failures("B", [0, 90, 91, 92, 93, 94])],
    ["interleaved", "Keep the account history across unrelated records", "malicious",
      [...failures("A", [1, 2]), [3, "B", "failure"], [4, "A", "success"], ...failures("A", [5, 6, 7])]],
    ["below", "Keep four failures quiet", "legitimate", failures("A", [0, 10, 20, 30])],
    ["expired", "Expire a failure outside the window", "legitimate", failures("A", [0, 15, 30, 45, 61])],
    ["separate", "Keep separate accounts below threshold", "legitimate", [...failures("A", [0, 1, 2]), ...failures("B", [3, 4, 5])]],
    ["success", "Exclude successful sign-ins from the count", "legitimate", [...failures("A", [1, 2, 3, 4]), [5, "A", "success"]]],
  ];
  const cases = examples.map(([id, title, kind, events]) => ({
    id, title, kind, severity: "medium", ok: raisesAlert(rule, events) === (kind === "malicious"),
  }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-03:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};
