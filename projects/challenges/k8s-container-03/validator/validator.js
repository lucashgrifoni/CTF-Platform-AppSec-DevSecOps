const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("k8s")) findings.push({ code: "missing-keyword-k8s", message: "Starter must mention 'k8s' in the challenge context.", severity: "medium" });
  if (!readme.includes("rbac")) findings.push({ code: "missing-keyword-rbac", message: "Starter must mention 'rbac' in the challenge context.", severity: "medium" });
  if (!readme.includes("least")) findings.push({ code: "missing-keyword-least", message: "Starter must mention 'least' in the challenge context.", severity: "medium" });
  if (!readme.includes("privilege")) findings.push({ code: "missing-keyword-privilege", message: "Starter must mention 'privilege' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "k8s-container-03", check: "starter-readme-keywords" },
  };
};
