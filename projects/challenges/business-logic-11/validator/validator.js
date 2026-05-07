const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("admin")) findings.push({ code: "missing-keyword-admin", message: "Starter must mention 'admin' in the challenge context.", severity: "medium" });
  if (!readme.includes("actions")) findings.push({ code: "missing-keyword-actions", message: "Starter must mention 'actions' in the challenge context.", severity: "medium" });
  if (!readme.includes("dual")) findings.push({ code: "missing-keyword-dual", message: "Starter must mention 'dual' in the challenge context.", severity: "medium" });
  if (!readme.includes("control")) findings.push({ code: "missing-keyword-control", message: "Starter must mention 'control' in the challenge context.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter must mention 'logging' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "business-logic-11", check: "starter-readme-keywords" },
  };
};
