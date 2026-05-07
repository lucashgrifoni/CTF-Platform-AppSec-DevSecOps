const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("sql")) findings.push({ code: "missing-keyword-sql", message: "Starter must mention 'sql' in the challenge context.", severity: "medium" });
  if (!readme.includes("injection")) findings.push({ code: "missing-keyword-injection", message: "Starter must mention 'injection' in the challenge context.", severity: "medium" });
  if (!readme.includes("parameteriz")) findings.push({ code: "missing-keyword-parameteriz", message: "Starter must mention 'parameteriz' in the challenge context.", severity: "medium" });
  if (!readme.includes("least")) findings.push({ code: "missing-keyword-least", message: "Starter must mention 'least' in the challenge context.", severity: "medium" });
  if (!readme.includes("privilege")) findings.push({ code: "missing-keyword-privilege", message: "Starter must mention 'privilege' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "web-monolith-07", check: "starter-readme-keywords" },
  };
};
