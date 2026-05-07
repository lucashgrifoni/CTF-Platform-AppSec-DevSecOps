const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("sso")) findings.push({ code: "missing-keyword-sso", message: "Starter must mention 'sso' in the challenge context.", severity: "medium" });
  if (!readme.includes("misconfig")) findings.push({ code: "missing-keyword-misconfig", message: "Starter must mention 'misconfig' in the challenge context.", severity: "medium" });
  if (!readme.includes("claims")) findings.push({ code: "missing-keyword-claims", message: "Starter must mention 'claims' in the challenge context.", severity: "medium" });
  if (!readme.includes("mapping")) findings.push({ code: "missing-keyword-mapping", message: "Starter must mention 'mapping' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "identity-session-12", check: "starter-readme-keywords" },
  };
};
