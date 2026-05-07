const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("detection")) findings.push({ code: "missing-keyword-detection", message: "Starter must mention 'detection' in the challenge context.", severity: "medium" });
  if (!readme.includes("rule")) findings.push({ code: "missing-keyword-rule", message: "Starter must mention 'rule' in the challenge context.", severity: "medium" });
  if (!readme.includes("brute")) findings.push({ code: "missing-keyword-brute", message: "Starter must mention 'brute' in the challenge context.", severity: "medium" });
  if (!readme.includes("force")) findings.push({ code: "missing-keyword-force", message: "Starter must mention 'force' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "observability-03", check: "starter-readme-keywords" },
  };
};
