const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("iac")) findings.push({ code: "missing-keyword-iac", message: "Starter must mention 'iac' in the challenge context.", severity: "medium" });
  if (!readme.includes("drift")) findings.push({ code: "missing-keyword-drift", message: "Starter must mention 'drift' in the challenge context.", severity: "medium" });
  if (!readme.includes("detection")) findings.push({ code: "missing-keyword-detection", message: "Starter must mention 'detection' in the challenge context.", severity: "medium" });
  if (!readme.includes("educational")) findings.push({ code: "missing-keyword-educational", message: "Starter must mention 'educational' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "iac-security-05", check: "starter-readme-keywords" },
  };
};
