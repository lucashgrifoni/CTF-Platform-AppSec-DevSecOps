const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter must mention 'secure' in the challenge context.", severity: "medium" });
  if (!readme.includes("coding")) findings.push({ code: "missing-keyword-coding", message: "Starter must mention 'coding' in the challenge context.", severity: "medium" });
  if (!readme.includes("with")) findings.push({ code: "missing-keyword-with", message: "Starter must mention 'with' in the challenge context.", severity: "medium" });
  if (!readme.includes("guardrails")) findings.push({ code: "missing-keyword-guardrails", message: "Starter must mention 'guardrails' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "ai-security-05", check: "starter-readme-keywords" },
  };
};
