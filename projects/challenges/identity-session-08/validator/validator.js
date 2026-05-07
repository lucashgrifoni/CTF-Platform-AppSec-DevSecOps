const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("oauth")) findings.push({ code: "missing-keyword-oauth", message: "Starter must mention 'oauth' in the challenge context.", severity: "medium" });
  if (!readme.includes("redirect")) findings.push({ code: "missing-keyword-redirect", message: "Starter must mention 'redirect' in the challenge context.", severity: "medium" });
  if (!readme.includes("uri")) findings.push({ code: "missing-keyword-uri", message: "Starter must mention 'uri' in the challenge context.", severity: "medium" });
  if (!readme.includes("allowlist")) findings.push({ code: "missing-keyword-allowlist", message: "Starter must mention 'allowlist' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "identity-session-08", check: "starter-readme-keywords" },
  };
};
