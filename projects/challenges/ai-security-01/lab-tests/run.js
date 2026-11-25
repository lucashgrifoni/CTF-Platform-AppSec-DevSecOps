const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { buildPrompt } = require(path.join(workspacePath, "prompt.cjs"));
  const examples = [
    ["credential", "Keep credential metadata local", "malicious", "Sign-in", "Check the login form",
      { credential: "example-token-not-real" }],
    ["contact", "Keep private contact details local", "malicious", "Delivery", "Check dispatch",
      { privateContact: "fictional contact A" }],
    ["nested", "Exclude an unfamiliar nested field", "malicious", "Invoice", "Review totals",
      { internal: { deskNote: "fictional private note" } }],
    ["ordinary", "Keep both public fields", "legitimate", "Printing", "Page two is blank", {}],
    ["punctuation", "Preserve punctuation and line breaks in the public summary", "legitimate",
      "Forms", "Step 1: review.\nStep 2: save.", {}],
  ];
  const cases = examples.map(([id, title, kind, topic, summary, privateFields]) => ({
    id, title, kind, severity: "medium",
    ok: buildPrompt({ topic, summary, ...privateFields }) === `Topic: ${topic}\nSummary: ${summary}`,
  }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "ai-security-01:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-01" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
