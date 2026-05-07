const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("remediation")) findings.push({ code: "missing-keyword-remediation", message: "Starter must mention 'remediation' in the challenge context.", severity: "medium" });
  if (!readme.includes("verifi")) findings.push({ code: "missing-keyword-verifi", message: "Starter must mention 'verifi' in the challenge context.", severity: "medium" });
  if (!readme.includes("determin")) findings.push({ code: "missing-keyword-determin", message: "Starter must mention 'determin' in the challenge context.", severity: "medium" });
  if (!readme.includes("istic")) findings.push({ code: "missing-keyword-istic", message: "Starter must mention 'istic' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "ai-security-11", check: "starter-readme-keywords" },
  };
};
