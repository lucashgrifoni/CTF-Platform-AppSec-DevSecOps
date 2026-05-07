const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("csrf")) findings.push({ code: "missing-keyword-csrf", message: "Starter must mention 'csrf' in the challenge context.", severity: "medium" });
  if (!readme.includes("sess")) findings.push({ code: "missing-keyword-sess", message: "Starter must mention 'sess' in the challenge context.", severity: "medium" });
  if (!readme.includes("double")) findings.push({ code: "missing-keyword-double", message: "Starter must mention 'double' in the challenge context.", severity: "medium" });
  if (!readme.includes("submit")) findings.push({ code: "missing-keyword-submit", message: "Starter must mention 'submit' in the challenge context.", severity: "medium" });
  if (!readme.includes("tokens")) findings.push({ code: "missing-keyword-tokens", message: "Starter must mention 'tokens' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "identity-session-05", check: "starter-readme-keywords" },
  };
};
