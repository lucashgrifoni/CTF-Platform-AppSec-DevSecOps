const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("csrf")) findings.push({ code: "missing-keyword-csrf", message: "Starter must mention 'csrf' in the challenge context.", severity: "medium" });
  if (!readme.includes("protect")) findings.push({ code: "missing-keyword-protect", message: "Starter must mention 'protect' in the challenge context.", severity: "medium" });
  if (!readme.includes("flow")) findings.push({ code: "missing-keyword-flow", message: "Starter must mention 'flow' in the challenge context.", severity: "medium" });
  if (!readme.includes("tic")) findings.push({ code: "missing-keyword-tic", message: "Starter must mention 'tic' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "web-monolith-05", check: "starter-readme-keywords" },
  };
};
