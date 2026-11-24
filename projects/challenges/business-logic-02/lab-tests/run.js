const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { quote } = require(path.join(workspacePath, "pricing.cjs"));
  const examples = [
    ["pair", "Decline a pair of distinct promotions", "malicious", 300, ["SAVE10", "FLASH20"], null],
    ["repeat", "Decline a repeated promotion", "malicious", 300, ["EXTRA15", "EXTRA15"], null],
    ["unknown", "Decline an unlisted code", "malicious", 300, ["RETIRED"], null],
    ["mixed", "Decline the whole list if an unknown code is included", "malicious", 300, ["SAVE10", "RETIRED"], null],
    ["plain", "Quote the subtotal without a coupon", "legitimate", 311, [], 311],
    ["ten", "Apply the ten percent promotion", "legitimate", 300, ["SAVE10"], 270],
    ["round", "Round the fifteen percent discount down to whole cents", "legitimate", 311, ["EXTRA15"], 265],
    ["twenty", "Apply the twenty percent promotion", "legitimate", 400, ["FLASH20"], 320],
  ];
  const cases = examples.map(([id, title, kind, cents, codes, expected]) => ({
    id, title, kind, severity: "medium", ok: quote(cents, codes) === expected,
  }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-02:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-02" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
