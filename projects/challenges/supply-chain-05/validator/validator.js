const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("dependency")) findings.push({ code: "missing-keyword-dependency", message: "Starter must mention 'dependency' in the challenge context.", severity: "medium" });
  if (!readme.includes("confusion")) findings.push({ code: "missing-keyword-confusion", message: "Starter must mention 'confusion' in the challenge context.", severity: "medium" });
  if (!readme.includes("mitigat")) findings.push({ code: "missing-keyword-mitigat", message: "Starter must mention 'mitigat' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "supply-chain-05", check: "starter-readme-keywords" },
  };
};
