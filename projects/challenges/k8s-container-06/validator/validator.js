const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("admission")) findings.push({ code: "missing-keyword-admission", message: "Starter must mention 'admission' in the challenge context.", severity: "medium" });
  if (!readme.includes("controls")) findings.push({ code: "missing-keyword-controls", message: "Starter must mention 'controls' in the challenge context.", severity: "medium" });
  if (!readme.includes("policies")) findings.push({ code: "missing-keyword-policies", message: "Starter must mention 'policies' in the challenge context.", severity: "medium" });
  if (!readme.includes("basic")) findings.push({ code: "missing-keyword-basic", message: "Starter must mention 'basic' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "k8s-container-06", check: "starter-readme-keywords" },
  };
};
