const path = require("node:path");
const { isDeepStrictEqual } = require("node:util");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { applyProfileUpdate } = require(path.join(workspacePath, "profile.cjs"));
  const examples = [
    ["role-change", "Reject a role update", "malicious", { role: "reviewer" }],
    ["mixed-fields", "Reject the whole patch when it also changes the ID", "malicious", { name: "Robin", id: "u-2" }],
    ["unknown-field", "Reject an undeclared profile field", "malicious", { badge: "blue" }],
    ["invalid-type", "Reject a non-text display name", "malicious", { name: 17 }],
    ["blank-name", "Reject a blank display name", "malicious", { name: "  " }],
    ["rename", "Change only the display name", "legitimate", { name: "Quinn" }],
    ["punctuation", "Preserve punctuation in a display name", "legitimate", { name: "Lee-Wren" }],
  ];
  const cases = examples.map(([id, title, kind, patch]) => {
    const original = { id: "u-1", name: "Alice", role: "user" };
    const profile = { ...original };
    const result = applyProfileUpdate(profile, patch);
    const expected = kind === "legitimate" ? { ...original, name: patch.name } : null;
    const ok = isDeepStrictEqual(result, expected) && isDeepStrictEqual(profile, original);
    return { id, title, kind, ok, severity: "medium" };
  });
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: manifest.id + ":v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};
