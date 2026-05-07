const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("fraud")) findings.push({ code: "missing-keyword-fraud", message: "Starter must mention 'fraud' in the challenge context.", severity: "medium" });
  if (!readme.includes("signals")) findings.push({ code: "missing-keyword-signals", message: "Starter must mention 'signals' in the challenge context.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter must mention 'logging' in the challenge context.", severity: "medium" });
  if (!readme.includes("detect")) findings.push({ code: "missing-keyword-detect", message: "Starter must mention 'detect' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "business-logic-06", check: "starter-readme-keywords" },
  };
};
