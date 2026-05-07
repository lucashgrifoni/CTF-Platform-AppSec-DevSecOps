const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("encryption")) findings.push({ code: "missing-keyword-encryption", message: "Starter must mention 'encryption' in the challenge context.", severity: "medium" });
  if (!readme.includes("rest")) findings.push({ code: "missing-keyword-rest", message: "Starter must mention 'rest' in the challenge context.", severity: "medium" });
  if (!readme.includes("required")) findings.push({ code: "missing-keyword-required", message: "Starter must mention 'required' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "iac-security-03", check: "starter-readme-keywords" },
  };
};
