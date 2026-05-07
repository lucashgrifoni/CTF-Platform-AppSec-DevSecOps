const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("secrets")) findings.push({ code: "missing-keyword-secrets", message: "Starter must mention 'secrets' in the challenge context.", severity: "medium" });
  if (!readme.includes("manager")) findings.push({ code: "missing-keyword-manager", message: "Starter must mention 'manager' in the challenge context.", severity: "medium" });
  if (!readme.includes("rotat")) findings.push({ code: "missing-keyword-rotat", message: "Starter must mention 'rotat' in the challenge context.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter must mention 'baseline' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "iac-security-11", check: "starter-readme-keywords" },
  };
};
