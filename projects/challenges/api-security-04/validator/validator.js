const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("broken")) findings.push({ code: "missing-keyword-broken", message: "Starter must mention 'broken' in the challenge context.", severity: "medium" });
  if (!readme.includes("authentication")) findings.push({ code: "missing-keyword-authentication", message: "Starter must mention 'authentication' in the challenge context.", severity: "medium" });
  if (!readme.includes("token")) findings.push({ code: "missing-keyword-token", message: "Starter must mention 'token' in the challenge context.", severity: "medium" });
  if (!readme.includes("handling")) findings.push({ code: "missing-keyword-handling", message: "Starter must mention 'handling' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "api-security-04", check: "starter-readme-keywords" },
  };
};
