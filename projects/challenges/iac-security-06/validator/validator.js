const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("cloud")) findings.push({ code: "missing-keyword-cloud", message: "Starter must mention 'cloud' in the challenge context.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter must mention 'logging' in the challenge context.", severity: "medium" });
  if (!readme.includes("enable")) findings.push({ code: "missing-keyword-enable", message: "Starter must mention 'enable' in the challenge context.", severity: "medium" });
  if (!readme.includes("audit")) findings.push({ code: "missing-keyword-audit", message: "Starter must mention 'audit' in the challenge context.", severity: "medium" });
  if (!readme.includes("logs")) findings.push({ code: "missing-keyword-logs", message: "Starter must mention 'logs' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "iac-security-06", check: "starter-readme-keywords" },
  };
};
