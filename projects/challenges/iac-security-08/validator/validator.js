const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("terraform")) findings.push({ code: "missing-keyword-terraform", message: "Starter must mention 'terraform' in the challenge context.", severity: "medium" });
  if (!readme.includes("state")) findings.push({ code: "missing-keyword-state", message: "Starter must mention 'state' in the challenge context.", severity: "medium" });
  if (!readme.includes("secrets")) findings.push({ code: "missing-keyword-secrets", message: "Starter must mention 'secrets' in the challenge context.", severity: "medium" });
  if (!readme.includes("hygiene")) findings.push({ code: "missing-keyword-hygiene", message: "Starter must mention 'hygiene' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "iac-security-08", check: "starter-readme-keywords" },
  };
};
