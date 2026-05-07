const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("file")) findings.push({ code: "missing-keyword-file", message: "Starter must mention 'file' in the challenge context.", severity: "medium" });
  if (!readme.includes("upload")) findings.push({ code: "missing-keyword-upload", message: "Starter must mention 'upload' in the challenge context.", severity: "medium" });
  if (!readme.includes("validation")) findings.push({ code: "missing-keyword-validation", message: "Starter must mention 'validation' in the challenge context.", severity: "medium" });
  if (!readme.includes("storage")) findings.push({ code: "missing-keyword-storage", message: "Starter must mention 'storage' in the challenge context.", severity: "medium" });
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter must mention 'secure' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "web-monolith-06", check: "starter-readme-keywords" },
  };
};
