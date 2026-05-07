const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter must mention 'secure' in the challenge context.", severity: "medium" });
  if (!readme.includes("prompt")) findings.push({ code: "missing-keyword-prompt", message: "Starter must mention 'prompt' in the challenge context.", severity: "medium" });
  if (!readme.includes("templates")) findings.push({ code: "missing-keyword-templates", message: "Starter must mention 'templates' in the challenge context.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter must mention 'baseline' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "ai-security-10", check: "starter-readme-keywords" },
  };
};
