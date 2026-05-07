const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("cors")) findings.push({ code: "missing-keyword-cors", message: "Starter must mention 'cors' in the challenge context.", severity: "medium" });
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter must mention 'secure' in the challenge context.", severity: "medium" });
  if (!readme.includes("origins")) findings.push({ code: "missing-keyword-origins", message: "Starter must mention 'origins' in the challenge context.", severity: "medium" });
  if (!readme.includes("allowlist")) findings.push({ code: "missing-keyword-allowlist", message: "Starter must mention 'allowlist' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "api-security-08", check: "starter-readme-keywords" },
  };
};
