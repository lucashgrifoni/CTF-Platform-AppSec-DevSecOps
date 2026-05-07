const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("cookies")) findings.push({ code: "missing-keyword-cookies", message: "Starter must mention 'cookies' in the challenge context.", severity: "medium" });
  if (!readme.includes("flags")) findings.push({ code: "missing-keyword-flags", message: "Starter must mention 'flags' in the challenge context.", severity: "medium" });
  if (!readme.includes("scope")) findings.push({ code: "missing-keyword-scope", message: "Starter must mention 'scope' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "identity-session-01", check: "starter-readme-keywords" },
  };
};
