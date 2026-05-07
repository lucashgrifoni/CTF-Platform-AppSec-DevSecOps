const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("injection")) findings.push({ code: "missing-keyword-injection", message: "Starter must mention 'injection' in the challenge context.", severity: "medium" });
  if (!readme.includes("param")) findings.push({ code: "missing-keyword-param", message: "Starter must mention 'param' in the challenge context.", severity: "medium" });
  if (!readme.includes("parameter")) findings.push({ code: "missing-keyword-parameter", message: "Starter must mention 'parameter' in the challenge context.", severity: "medium" });
  if (!readme.includes("nosql")) findings.push({ code: "missing-keyword-nosql", message: "Starter must mention 'nosql' in the challenge context.", severity: "medium" });
  if (!readme.includes("sql")) findings.push({ code: "missing-keyword-sql", message: "Starter must mention 'sql' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "api-security-05", check: "starter-readme-keywords" },
  };
};
