const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("prompt")) findings.push({ code: "missing-keyword-prompt", message: "Starter must mention 'prompt' in the challenge context.", severity: "medium" });
  if (!readme.includes("hygiene")) findings.push({ code: "missing-keyword-hygiene", message: "Starter must mention 'hygiene' in the challenge context.", severity: "medium" });
  if (!readme.includes("avoid")) findings.push({ code: "missing-keyword-avoid", message: "Starter must mention 'avoid' in the challenge context.", severity: "medium" });
  if (!readme.includes("leakage")) findings.push({ code: "missing-keyword-leakage", message: "Starter must mention 'leakage' in the challenge context.", severity: "medium" });
  if (!readme.includes("secrets")) findings.push({ code: "missing-keyword-secrets", message: "Starter must mention 'secrets' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "ai-security-01", check: "starter-readme-keywords" },
  };
};
