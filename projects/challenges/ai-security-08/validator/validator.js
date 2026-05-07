const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("human")) findings.push({ code: "missing-keyword-human", message: "Starter must mention 'human' in the challenge context.", severity: "medium" });
  if (!readme.includes("the")) findings.push({ code: "missing-keyword-the", message: "Starter must mention 'the' in the challenge context.", severity: "medium" });
  if (!readme.includes("loop")) findings.push({ code: "missing-keyword-loop", message: "Starter must mention 'loop' in the challenge context.", severity: "medium" });
  if (!readme.includes("approvals")) findings.push({ code: "missing-keyword-approvals", message: "Starter must mention 'approvals' in the challenge context.", severity: "medium" });
  if (!readme.includes("logs")) findings.push({ code: "missing-keyword-logs", message: "Starter must mention 'logs' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "ai-security-08", check: "starter-readme-keywords" },
  };
};
