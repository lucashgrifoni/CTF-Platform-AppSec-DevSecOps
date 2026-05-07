const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("code")) findings.push({ code: "missing-keyword-code", message: "Starter must mention 'code' in the challenge context.", severity: "medium" });
  if (!readme.includes("review")) findings.push({ code: "missing-keyword-review", message: "Starter must mention 'review' in the challenge context.", severity: "medium" });
  if (!readme.includes("triage")) findings.push({ code: "missing-keyword-triage", message: "Starter must mention 'triage' in the challenge context.", severity: "medium" });
  if (!readme.includes("explain")) findings.push({ code: "missing-keyword-explain", message: "Starter must mention 'explain' in the challenge context.", severity: "medium" });
  if (!readme.includes("able")) findings.push({ code: "missing-keyword-able", message: "Starter must mention 'able' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "ai-security-02", check: "starter-readme-keywords" },
  };
};
