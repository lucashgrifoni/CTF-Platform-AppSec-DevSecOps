const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("alert")) findings.push({ code: "missing-keyword-alert", message: "Starter must mention 'alert' in the challenge context.", severity: "medium" });
  if (!readme.includes("fatigue")) findings.push({ code: "missing-keyword-fatigue", message: "Starter must mention 'fatigue' in the challenge context.", severity: "medium" });
  if (!readme.includes("tuning")) findings.push({ code: "missing-keyword-tuning", message: "Starter must mention 'tuning' in the challenge context.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter must mention 'baseline' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "observability-04", check: "starter-readme-keywords" },
  };
};
