const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("package")) findings.push({ code: "missing-keyword-package", message: "Starter must mention 'package' in the challenge context.", severity: "medium" });
  if (!readme.includes("scripts")) findings.push({ code: "missing-keyword-scripts", message: "Starter must mention 'scripts' in the challenge context.", severity: "medium" });
  if (!readme.includes("risk")) findings.push({ code: "missing-keyword-risk", message: "Starter must mention 'risk' in the challenge context.", severity: "medium" });
  if (!readme.includes("mitigat")) findings.push({ code: "missing-keyword-mitigat", message: "Starter must mention 'mitigat' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "supply-chain-10", check: "starter-readme-keywords" },
  };
};
