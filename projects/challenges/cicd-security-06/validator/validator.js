const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("sast")) findings.push({ code: "missing-keyword-sast", message: "Starter must mention 'sast' in the challenge context.", severity: "medium" });
  if (!readme.includes("config")) findings.push({ code: "missing-keyword-config", message: "Starter must mention 'config' in the challenge context.", severity: "medium" });
  if (!readme.includes("avoid")) findings.push({ code: "missing-keyword-avoid", message: "Starter must mention 'avoid' in the challenge context.", severity: "medium" });
  if (!readme.includes("noise")) findings.push({ code: "missing-keyword-noise", message: "Starter must mention 'noise' in the challenge context.", severity: "medium" });
  if (!readme.includes("focus")) findings.push({ code: "missing-keyword-focus", message: "Starter must mention 'focus' in the challenge context.", severity: "medium" });
  if (!readme.includes("high")) findings.push({ code: "missing-keyword-high", message: "Starter must mention 'high' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "cicd-security-06", check: "starter-readme-keywords" },
  };
};
