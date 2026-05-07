const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter must mention 'policy' in the challenge context.", severity: "medium" });
  if (!readme.includes("code")) findings.push({ code: "missing-keyword-code", message: "Starter must mention 'code' in the challenge context.", severity: "medium" });
  if (!readme.includes("for")) findings.push({ code: "missing-keyword-for", message: "Starter must mention 'for' in the challenge context.", severity: "medium" });
  if (!readme.includes("iac")) findings.push({ code: "missing-keyword-iac", message: "Starter must mention 'iac' in the challenge context.", severity: "medium" });
  if (!readme.includes("pack")) findings.push({ code: "missing-keyword-pack", message: "Starter must mention 'pack' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "iac-security-09", check: "starter-readme-keywords" },
  };
};
