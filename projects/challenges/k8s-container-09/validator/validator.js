const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("container")) findings.push({ code: "missing-keyword-container", message: "Starter must mention 'container' in the challenge context.", severity: "medium" });
  if (!readme.includes("scanning")) findings.push({ code: "missing-keyword-scanning", message: "Starter must mention 'scanning' in the challenge context.", severity: "medium" });
  if (!readme.includes("gate")) findings.push({ code: "missing-keyword-gate", message: "Starter must mention 'gate' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "k8s-container-09", check: "starter-readme-keywords" },
  };
};
