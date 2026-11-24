const fs = require("node:fs");
const path = require("node:path");

function permits(policy, operation, committed, matchesManifest, reviewed) {
  const enabled = operation === "build" ? policy.buildsEnabled : policy.updatesEnabled;
  const lockRules = new Map([
    ["optional", true], ["required", committed], ["frozen", committed && matchesManifest],
  ]);
  const reviewAllowed = policy.reviewMode === "optional" || (policy.reviewMode === "required" && reviewed);
  return enabled === true && lockRules.get(policy.lockfileMode) === true && (operation === "build" || reviewAllowed);
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const policy = JSON.parse(fs.readFileSync(path.join(workspacePath, "update-policy.json"), "utf8"));
  const examples = [
    ["missing-build", "Decline a build without a committed lockfile", "malicious", "build", false, true, false],
    ["stale-build", "Decline a build with manifest drift", "malicious", "build", true, false, false],
    ["missing-update", "Decline a reviewed update without a committed lockfile", "malicious", "update", false, true, true],
    ["stale-update", "Decline a reviewed update with manifest drift", "malicious", "update", true, false, true],
    ["unreviewed", "Decline an unreviewed update", "malicious", "update", true, true, false],
    ["build", "Permit an ordinary frozen install", "legitimate", "build", true, true, false],
    ["update", "Permit a reviewed synchronized update", "legitimate", "update", true, true, true],
  ];
  const cases = examples.map(([id, title, kind, operation, committed, matches, reviewed]) => ({
    id, title, kind, severity: "medium",
    ok: permits(policy, operation, committed, matches, reviewed) === (kind === "legitimate"),
  }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-01:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};
