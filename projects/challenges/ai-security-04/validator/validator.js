const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("threat")) findings.push({ code: "missing-keyword-threat", message: "Starter must mention 'threat' in the challenge context.", severity: "medium" });
  if (!readme.includes("modeling")) findings.push({ code: "missing-keyword-modeling", message: "Starter must mention 'modeling' in the challenge context.", severity: "medium" });
  if (!readme.includes("assisted")) findings.push({ code: "missing-keyword-assisted", message: "Starter must mention 'assisted' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "ai-security-04", check: "starter-readme-keywords" },
  };
};
