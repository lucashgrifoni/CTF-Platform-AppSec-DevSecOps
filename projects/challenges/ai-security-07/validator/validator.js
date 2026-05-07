const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("model")) findings.push({ code: "missing-keyword-model", message: "Starter must mention 'model' in the challenge context.", severity: "medium" });
  if (!readme.includes("output")) findings.push({ code: "missing-keyword-output", message: "Starter must mention 'output' in the challenge context.", severity: "medium" });
  if (!readme.includes("injection")) findings.push({ code: "missing-keyword-injection", message: "Starter must mention 'injection' in the challenge context.", severity: "medium" });
  if (!readme.includes("sanitiz")) findings.push({ code: "missing-keyword-sanitiz", message: "Starter must mention 'sanitiz' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "ai-security-07", check: "starter-readme-keywords" },
  };
};
