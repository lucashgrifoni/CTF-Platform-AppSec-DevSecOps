const fs = require("node:fs");
const path = require("node:path");
const { LEAKED_KEY_ID, readRotation, isRevoked, readRules } = require("./records.js");

const LEAKED_HEX = "51c0ffee9a2b7d4e6f1a3c5b7d9e0f12";

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const rules = () => readRules(workspacePath) || [];
  const flags = (text) => rules().some((rule) => rule.regex.test(text));

  const examples = [
    ["leaked-key-revoked", "Revoke the key that is still in the history", "malicious", () => isRevoked(workspacePath, LEAKED_KEY_ID)],
    ["no-key-value", "Keep key values out of the rotation record", "malicious", () => {
      const text = fs.readFileSync(path.join(workspacePath, "rotation.json"), "utf8");
      return !/pk_lab_[0-9a-f]+/.test(text);
    }],
    ["scanner-catches-leak", "Make the secret scanner catch the leaked line", "malicious", () =>
      flags(`  apiKey: "pk_lab_${LEAKED_HEX}",`)],
    ["scanner-catches-next", "Make the scanner catch any key of the same format, not just this one", "malicious", () =>
      flags('const key = "pk_lab_0123456789abcdef0123456789abcdef";') &&
      !rules().some((rule) => rule.source.includes(LEAKED_HEX))],
    ["scanner-quiet", "Do not flag code that reads the key from the environment", "legitimate", () =>
      !flags("  apiKey: process.env.PAYMENTS_API_KEY,") && !flags('const label = "payments key rotation runbook";')],
    ["replacement-active", "Point the service at a new, unrevoked key", "legitimate", () => {
      const rotation = readRotation(workspacePath);
      return Boolean(rotation) && typeof rotation.active === "string" && /^payments-key-/.test(rotation.active) &&
        rotation.active !== LEAKED_KEY_ID && !rotation.revoked.includes(rotation.active);
    }],
    // The sample is assembled at run time so the file itself holds nothing shaped like a key.
    ["scanner-keeps-rules", "Keep the existing scanner rules working", "legitimate", () =>
      flags(["AK", "IA"].join("") + "EXAMPLE".padEnd(16, "X"))],
  ];

  const cases = examples.map(([id, title, kind, check]) => {
    let ok = false;
    try {
      ok = check() === true;
    } catch {
      ok = false;
    }
    return { id, title, kind, severity: "high", ok };
  });
  const failed = cases.filter((entry) => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-13:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-13" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
