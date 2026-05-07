const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("build")) findings.push({ code: "missing-keyword-build", message: "Starter must mention 'build' in the challenge context.", severity: "medium" });
  if (!readme.includes("reproduc")) findings.push({ code: "missing-keyword-reproduc", message: "Starter must mention 'reproduc' in the challenge context.", severity: "medium" });
  if (!readme.includes("able")) findings.push({ code: "missing-keyword-able", message: "Starter must mention 'able' in the challenge context.", severity: "medium" });
  if (!readme.includes("checks")) findings.push({ code: "missing-keyword-checks", message: "Starter must mention 'checks' in the challenge context.", severity: "medium" });
  if (!readme.includes("basic")) findings.push({ code: "missing-keyword-basic", message: "Starter must mention 'basic' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "cicd-security-09", check: "starter-readme-keywords" },
  };
};
