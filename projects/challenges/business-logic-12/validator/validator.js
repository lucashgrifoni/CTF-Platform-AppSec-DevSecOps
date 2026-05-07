const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("negative")) findings.push({ code: "missing-keyword-negative", message: "Starter must mention 'negative' in the challenge context.", severity: "medium" });
  if (!readme.includes("testing")) findings.push({ code: "missing-keyword-testing", message: "Starter must mention 'testing' in the challenge context.", severity: "medium" });
  if (!readme.includes("abuse")) findings.push({ code: "missing-keyword-abuse", message: "Starter must mention 'abuse' in the challenge context.", severity: "medium" });
  if (!readme.includes("cases")) findings.push({ code: "missing-keyword-cases", message: "Starter must mention 'cases' in the challenge context.", severity: "medium" });
  if (!readme.includes("pack")) findings.push({ code: "missing-keyword-pack", message: "Starter must mention 'pack' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "business-logic-12", check: "starter-readme-keywords" },
  };
};
