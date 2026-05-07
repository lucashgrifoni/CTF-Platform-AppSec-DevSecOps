const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("business")) findings.push({ code: "missing-keyword-business", message: "Starter must mention 'business' in the challenge context.", severity: "medium" });
  if (!readme.includes("invariants")) findings.push({ code: "missing-keyword-invariants", message: "Starter must mention 'invariants' in the challenge context.", severity: "medium" });
  if (!readme.includes("consistency")) findings.push({ code: "missing-keyword-consistency", message: "Starter must mention 'consistency' in the challenge context.", severity: "medium" });
  if (!readme.includes("validation")) findings.push({ code: "missing-keyword-validation", message: "Starter must mention 'validation' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "business-logic-10", check: "starter-readme-keywords" },
  };
};
