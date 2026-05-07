const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("breakglass")) findings.push({ code: "missing-keyword-breakglass", message: "Starter must mention 'breakglass' in the challenge context.", severity: "medium" });
  if (!readme.includes("access")) findings.push({ code: "missing-keyword-access", message: "Starter must mention 'access' in the challenge context.", severity: "medium" });
  if (!readme.includes("emergency")) findings.push({ code: "missing-keyword-emergency", message: "Starter must mention 'emergency' in the challenge context.", severity: "medium" });
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter must mention 'secure' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "iac-security-12", check: "starter-readme-keywords" },
  };
};
