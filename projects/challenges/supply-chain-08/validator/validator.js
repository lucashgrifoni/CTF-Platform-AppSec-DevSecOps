const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("integrity")) findings.push({ code: "missing-keyword-integrity", message: "Starter must mention 'integrity' in the challenge context.", severity: "medium" });
  if (!readme.includes("signature")) findings.push({ code: "missing-keyword-signature", message: "Starter must mention 'signature' in the challenge context.", severity: "medium" });
  if (!readme.includes("verification")) findings.push({ code: "missing-keyword-verification", message: "Starter must mention 'verification' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "supply-chain-08", check: "starter-readme-keywords" },
  };
};
