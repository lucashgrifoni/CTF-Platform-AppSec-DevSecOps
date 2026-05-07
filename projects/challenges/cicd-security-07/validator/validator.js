const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("branch")) findings.push({ code: "missing-keyword-branch", message: "Starter must mention 'branch' in the challenge context.", severity: "medium" });
  if (!readme.includes("protections")) findings.push({ code: "missing-keyword-protections", message: "Starter must mention 'protections' in the challenge context.", severity: "medium" });
  if (!readme.includes("required")) findings.push({ code: "missing-keyword-required", message: "Starter must mention 'required' in the challenge context.", severity: "medium" });
  if (!readme.includes("checks")) findings.push({ code: "missing-keyword-checks", message: "Starter must mention 'checks' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "cicd-security-07", check: "starter-readme-keywords" },
  };
};
