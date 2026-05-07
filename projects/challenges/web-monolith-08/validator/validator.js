const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("open")) findings.push({ code: "missing-keyword-open", message: "Starter must mention 'open' in the challenge context.", severity: "medium" });
  if (!readme.includes("redirect")) findings.push({ code: "missing-keyword-redirect", message: "Starter must mention 'redirect' in the challenge context.", severity: "medium" });
  if (!readme.includes("validation")) findings.push({ code: "missing-keyword-validation", message: "Starter must mention 'validation' in the challenge context.", severity: "medium" });
  if (!readme.includes("url")) findings.push({ code: "missing-keyword-url", message: "Starter must mention 'url' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "web-monolith-08", check: "starter-readme-keywords" },
  };
};
