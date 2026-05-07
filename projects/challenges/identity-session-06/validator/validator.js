const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("mfa")) findings.push({ code: "missing-keyword-mfa", message: "Starter must mention 'mfa' in the challenge context.", severity: "medium" });
  if (!readme.includes("enforcement")) findings.push({ code: "missing-keyword-enforcement", message: "Starter must mention 'enforcement' in the challenge context.", severity: "medium" });
  if (!readme.includes("fallback")) findings.push({ code: "missing-keyword-fallback", message: "Starter must mention 'fallback' in the challenge context.", severity: "medium" });
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter must mention 'secure' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "identity-session-06", check: "starter-readme-keywords" },
  };
};
