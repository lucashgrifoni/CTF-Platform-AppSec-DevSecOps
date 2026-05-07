const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("oidc")) findings.push({ code: "missing-keyword-oidc", message: "Starter must mention 'oidc' in the challenge context.", severity: "medium" });
  if (!readme.includes("tokens")) findings.push({ code: "missing-keyword-tokens", message: "Starter must mention 'tokens' in the challenge context.", severity: "medium" });
  if (!readme.includes("short")) findings.push({ code: "missing-keyword-short", message: "Starter must mention 'short' in the challenge context.", severity: "medium" });
  if (!readme.includes("duration")) findings.push({ code: "missing-keyword-duration", message: "Starter must mention 'duration' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "cicd-security-08", check: "starter-readme-keywords" },
  };
};
