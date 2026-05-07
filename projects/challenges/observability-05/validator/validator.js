const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("structured")) findings.push({ code: "missing-keyword-structured", message: "Starter must mention 'structured' in the challenge context.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter must mention 'logging' in the challenge context.", severity: "medium" });
  if (!readme.includes("correlation")) findings.push({ code: "missing-keyword-correlation", message: "Starter must mention 'correlation' in the challenge context.", severity: "medium" });
  if (!readme.includes("ids")) findings.push({ code: "missing-keyword-ids", message: "Starter must mention 'ids' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "observability-05", check: "starter-readme-keywords" },
  };
};
