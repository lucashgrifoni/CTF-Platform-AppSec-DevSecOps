const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("race")) findings.push({ code: "missing-keyword-race", message: "Starter must mention 'race' in the challenge context.", severity: "medium" });
  if (!readme.includes("condition")) findings.push({ code: "missing-keyword-condition", message: "Starter must mention 'condition' in the challenge context.", severity: "medium" });
  if (!readme.includes("double")) findings.push({ code: "missing-keyword-double", message: "Starter must mention 'double' in the challenge context.", severity: "medium" });
  if (!readme.includes("spend")) findings.push({ code: "missing-keyword-spend", message: "Starter must mention 'spend' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "business-logic-01", check: "starter-readme-keywords" },
  };
};
