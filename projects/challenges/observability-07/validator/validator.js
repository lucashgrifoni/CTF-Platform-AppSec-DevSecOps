const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("sensitive")) findings.push({ code: "missing-keyword-sensitive", message: "Starter must mention 'sensitive' in the challenge context.", severity: "medium" });
  if (!readme.includes("actions")) findings.push({ code: "missing-keyword-actions", message: "Starter must mention 'actions' in the challenge context.", severity: "medium" });
  if (!readme.includes("alerting")) findings.push({ code: "missing-keyword-alerting", message: "Starter must mention 'alerting' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "observability-07", check: "starter-readme-keywords" },
  };
};
