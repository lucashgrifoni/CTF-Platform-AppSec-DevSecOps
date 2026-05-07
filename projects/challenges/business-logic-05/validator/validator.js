const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("price")) findings.push({ code: "missing-keyword-price", message: "Starter must mention 'price' in the challenge context.", severity: "medium" });
  if (!readme.includes("tampering")) findings.push({ code: "missing-keyword-tampering", message: "Starter must mention 'tampering' in the challenge context.", severity: "medium" });
  if (!readme.includes("validation")) findings.push({ code: "missing-keyword-validation", message: "Starter must mention 'validation' in the challenge context.", severity: "medium" });
  if (!readme.includes("server")) findings.push({ code: "missing-keyword-server", message: "Starter must mention 'server' in the challenge context.", severity: "medium" });
  if (!readme.includes("side")) findings.push({ code: "missing-keyword-side", message: "Starter must mention 'side' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "business-logic-05", check: "starter-readme-keywords" },
  };
};
