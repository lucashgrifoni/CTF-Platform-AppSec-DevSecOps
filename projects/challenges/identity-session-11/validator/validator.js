const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("device")) findings.push({ code: "missing-keyword-device", message: "Starter must mention 'device' in the challenge context.", severity: "medium" });
  if (!readme.includes("session")) findings.push({ code: "missing-keyword-session", message: "Starter must mention 'session' in the challenge context.", severity: "medium" });
  if (!readme.includes("management")) findings.push({ code: "missing-keyword-management", message: "Starter must mention 'management' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "identity-session-11", check: "starter-readme-keywords" },
  };
};
