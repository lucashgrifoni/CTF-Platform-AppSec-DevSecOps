const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("api")) findings.push({ code: "missing-keyword-api", message: "Starter must mention 'api' in the challenge context.", severity: "medium" });
  if (!readme.includes("gateway")) findings.push({ code: "missing-keyword-gateway", message: "Starter must mention 'gateway' in the challenge context.", severity: "medium" });
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter must mention 'policy' in the challenge context.", severity: "medium" });
  if (!readme.includes("pack")) findings.push({ code: "missing-keyword-pack", message: "Starter must mention 'pack' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "api-security-12", check: "starter-readme-keywords" },
  };
};
