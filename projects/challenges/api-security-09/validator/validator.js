const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("api")) findings.push({ code: "missing-keyword-api", message: "Starter must mention 'api' in the challenge context.", severity: "medium" });
  if (!readme.includes("schema")) findings.push({ code: "missing-keyword-schema", message: "Starter must mention 'schema' in the challenge context.", severity: "medium" });
  if (!readme.includes("drift")) findings.push({ code: "missing-keyword-drift", message: "Starter must mention 'drift' in the challenge context.", severity: "medium" });
  if (!readme.includes("contract")) findings.push({ code: "missing-keyword-contract", message: "Starter must mention 'contract' in the challenge context.", severity: "medium" });
  if (!readme.includes("openapi")) findings.push({ code: "missing-keyword-openapi", message: "Starter must mention 'openapi' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "api-security-09", check: "starter-readme-keywords" },
  };
};
