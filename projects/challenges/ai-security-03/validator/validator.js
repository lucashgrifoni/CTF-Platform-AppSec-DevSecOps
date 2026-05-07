const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter must mention 'policy' in the challenge context.", severity: "medium" });
  if (!readme.includes("use")) findings.push({ code: "missing-keyword-use", message: "Starter must mention 'use' in the challenge context.", severity: "medium" });
  if (!readme.includes("sdlc")) findings.push({ code: "missing-keyword-sdlc", message: "Starter must mention 'sdlc' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "ai-security-03", check: "starter-readme-keywords" },
  };
};
