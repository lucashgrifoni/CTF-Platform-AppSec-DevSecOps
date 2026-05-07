const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("access")) findings.push({ code: "missing-keyword-access", message: "Starter must mention 'access' in the challenge context.", severity: "medium" });
  if (!readme.includes("tiers")) findings.push({ code: "missing-keyword-tiers", message: "Starter must mention 'tiers' in the challenge context.", severity: "medium" });
  if (!readme.includes("entitlement")) findings.push({ code: "missing-keyword-entitlement", message: "Starter must mention 'entitlement' in the challenge context.", severity: "medium" });
  if (!readme.includes("checks")) findings.push({ code: "missing-keyword-checks", message: "Starter must mention 'checks' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "business-logic-09", check: "starter-readme-keywords" },
  };
};
