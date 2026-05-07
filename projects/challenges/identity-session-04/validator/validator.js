const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("logout")) findings.push({ code: "missing-keyword-logout", message: "Starter must mention 'logout' in the challenge context.", severity: "medium" });
  if (!readme.includes("revoke")) findings.push({ code: "missing-keyword-revoke", message: "Starter must mention 'revoke' in the challenge context.", severity: "medium" });
  if (!readme.includes("refresh")) findings.push({ code: "missing-keyword-refresh", message: "Starter must mention 'refresh' in the challenge context.", severity: "medium" });
  if (!readme.includes("tokens")) findings.push({ code: "missing-keyword-tokens", message: "Starter must mention 'tokens' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "identity-session-04", check: "starter-readme-keywords" },
  };
};
