const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("iam")) findings.push({ code: "missing-keyword-iam", message: "Starter must mention 'iam' in the challenge context.", severity: "medium" });
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter must mention 'policy' in the challenge context.", severity: "medium" });
  if (!readme.includes("wildcard")) findings.push({ code: "missing-keyword-wildcard", message: "Starter must mention 'wildcard' in the challenge context.", severity: "medium" });
  if (!readme.includes("actions")) findings.push({ code: "missing-keyword-actions", message: "Starter must mention 'actions' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "iac-security-04", check: "starter-readme-keywords" },
  };
};
