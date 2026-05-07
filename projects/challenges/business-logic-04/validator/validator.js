const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("limits")) findings.push({ code: "missing-keyword-limits", message: "Starter must mention 'limits' in the challenge context.", severity: "medium" });
  if (!readme.includes("per")) findings.push({ code: "missing-keyword-per", message: "Starter must mention 'per' in the challenge context.", severity: "medium" });
  if (!readme.includes("user")) findings.push({ code: "missing-keyword-user", message: "Starter must mention 'user' in the challenge context.", severity: "medium" });
  if (!readme.includes("quotas")) findings.push({ code: "missing-keyword-quotas", message: "Starter must mention 'quotas' in the challenge context.", severity: "medium" });
  if (!readme.includes("burst")) findings.push({ code: "missing-keyword-burst", message: "Starter must mention 'burst' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "business-logic-04", check: "starter-readme-keywords" },
  };
};
