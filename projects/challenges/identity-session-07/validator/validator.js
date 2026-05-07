const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("password")) findings.push({ code: "missing-keyword-password", message: "Starter must mention 'password' in the challenge context.", severity: "medium" });
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter must mention 'policy' in the challenge context.", severity: "medium" });
  if (!readme.includes("rate")) findings.push({ code: "missing-keyword-rate", message: "Starter must mention 'rate' in the challenge context.", severity: "medium" });
  if (!readme.includes("limits")) findings.push({ code: "missing-keyword-limits", message: "Starter must mention 'limits' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "identity-session-07", check: "starter-readme-keywords" },
  };
};
