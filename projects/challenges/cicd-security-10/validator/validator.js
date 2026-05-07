const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("dast")) findings.push({ code: "missing-keyword-dast", message: "Starter must mention 'dast' in the challenge context.", severity: "medium" });
  if (!readme.includes("ambiente")) findings.push({ code: "missing-keyword-ambiente", message: "Starter must mention 'ambiente' in the challenge context.", severity: "medium" });
  if (!readme.includes("local")) findings.push({ code: "missing-keyword-local", message: "Starter must mention 'local' in the challenge context.", severity: "medium" });
  if (!readme.includes("lab")) findings.push({ code: "missing-keyword-lab", message: "Starter must mention 'lab' in the challenge context.", severity: "medium" });
  if (!readme.includes("only")) findings.push({ code: "missing-keyword-only", message: "Starter must mention 'only' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "cicd-security-10", check: "starter-readme-keywords" },
  };
};
