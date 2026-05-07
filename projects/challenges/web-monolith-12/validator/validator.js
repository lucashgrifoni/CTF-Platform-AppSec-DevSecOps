const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("depend")) findings.push({ code: "missing-keyword-depend", message: "Starter must mention 'depend' in the challenge context.", severity: "medium" });
  if (!readme.includes("ency")) findings.push({ code: "missing-keyword-ency", message: "Starter must mention 'ency' in the challenge context.", severity: "medium" });
  if (!readme.includes("vulner")) findings.push({ code: "missing-keyword-vulner", message: "Starter must mention 'vulner' in the challenge context.", severity: "medium" });
  if (!readme.includes("able")) findings.push({ code: "missing-keyword-able", message: "Starter must mention 'able' in the challenge context.", severity: "medium" });
  if (!readme.includes("triage")) findings.push({ code: "missing-keyword-triage", message: "Starter must mention 'triage' in the challenge context.", severity: "medium" });
  if (!readme.includes("patch")) findings.push({ code: "missing-keyword-patch", message: "Starter must mention 'patch' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "web-monolith-12", check: "starter-readme-keywords" },
  };
};
