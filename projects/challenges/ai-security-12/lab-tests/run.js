const path = require("node:path");

const H = "9c1f".repeat(16);
exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { audit } = require(path.join(workspacePath, "aiAudit.cjs"));
  const commits = [
    { sha: "a1", author: "ana", aiAssisted: true, reviewers: ["bia"], mergedAt: "2026-11-02" },
    { sha: "b2", author: "ana", aiAssisted: true, reviewers: ["bia"], mergedAt: "2026-11-03" },
    { sha: "c3", author: "carl", aiAssisted: true, reviewers: ["carl"], mergedAt: "2026-11-04" },
    { sha: "d4", author: "dana", aiAssisted: true, reviewers: ["eli"], mergedAt: "2026-11-05" },
    { sha: "e5", author: "eli", aiAssisted: true, reviewers: ["fay"], mergedAt: "2026-11-06" },
    { sha: "f6", author: "fay", aiAssisted: false, reviewers: ["ana"], mergedAt: "2026-11-07" },
  ];
  const records = [
    { commit: "a1", model: "lab-coder", modelVersion: "2026-10", promptHash: H, approvedBy: "bia" },
    { commit: "c3", model: "lab-coder", modelVersion: "2026-10", promptHash: H, approvedBy: "carl" },
    { commit: "d4", model: "lab-coder", modelVersion: "", promptHash: "abc", approvedBy: "eli" },
    { commit: "e5", model: "lab-coder", modelVersion: "2026-10", promptHash: H, approvedBy: "zoe" },
  ];
  let out = null;
  try { out = audit(JSON.parse(JSON.stringify(commits)), JSON.parse(JSON.stringify(records))); } catch { out = null; }
  const compliant = new Set(out?.compliant ?? []);
  const flagged = sha => (out?.findings ?? []).some(f => f.sha === sha);
  const cases = [
    { id: "no-record", title: "An AI-assisted commit without a usage record is flagged", kind: "malicious", ok: flagged("b2") && !compliant.has("b2") },
    { id: "self-review", title: "An AI-assisted commit reviewed only by its author is flagged", kind: "malicious", ok: flagged("c3") && !compliant.has("c3") },
    { id: "incomplete-record", title: "A record without model version or a valid prompt hash is flagged", kind: "malicious", ok: flagged("d4") && !compliant.has("d4") },
    { id: "phantom-approver", title: "A record approved by someone who never reviewed the commit is flagged", kind: "malicious", ok: flagged("e5") && !compliant.has("e5") },
    { id: "compliant", title: "A traced, independently reviewed AI commit and a non-AI commit are compliant", kind: "legitimate",
      ok: compliant.has("a1") && compliant.has("f6") && !flagged("a1") && !flagged("f6") },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "ai-security-12:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-12" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
