const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("incident")) findings.push({ code: "missing-keyword-incident", message: "Starter must mention 'incident' in the challenge context.", severity: "medium" });
  if (!readme.includes("timeline")) findings.push({ code: "missing-keyword-timeline", message: "Starter must mention 'timeline' in the challenge context.", severity: "medium" });
  if (!readme.includes("audit")) findings.push({ code: "missing-keyword-audit", message: "Starter must mention 'audit' in the challenge context.", severity: "medium" });
  if (!readme.includes("correlation")) findings.push({ code: "missing-keyword-correlation", message: "Starter must mention 'correlation' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "observability-10", check: "starter-readme-keywords" },
  };
};
