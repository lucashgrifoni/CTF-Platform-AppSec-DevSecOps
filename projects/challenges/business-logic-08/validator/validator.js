const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("inventory")) findings.push({ code: "missing-keyword-inventory", message: "Starter must mention 'inventory' in the challenge context.", severity: "medium" });
  if (!readme.includes("abuse")) findings.push({ code: "missing-keyword-abuse", message: "Starter must mention 'abuse' in the challenge context.", severity: "medium" });
  if (!readme.includes("oversell")) findings.push({ code: "missing-keyword-oversell", message: "Starter must mention 'oversell' in the challenge context.", severity: "medium" });
  if (!readme.includes("prevention")) findings.push({ code: "missing-keyword-prevention", message: "Starter must mention 'prevention' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "business-logic-08", check: "starter-readme-keywords" },
  };
};
