const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("data")) findings.push({ code: "missing-keyword-data", message: "Starter must mention 'data' in the challenge context.", severity: "medium" });
  if (!readme.includes("governance")) findings.push({ code: "missing-keyword-governance", message: "Starter must mention 'governance' in the challenge context.", severity: "medium" });
  if (!readme.includes("classif")) findings.push({ code: "missing-keyword-classif", message: "Starter must mention 'classif' in the challenge context.", severity: "medium" });
  if (!readme.includes("redaction")) findings.push({ code: "missing-keyword-redaction", message: "Starter must mention 'redaction' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "ai-security-06", check: "starter-readme-keywords" },
  };
};
