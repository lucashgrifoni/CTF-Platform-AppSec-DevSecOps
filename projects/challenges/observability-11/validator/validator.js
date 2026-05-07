const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("authz")) findings.push({ code: "missing-keyword-authz", message: "Starter must mention 'authz' in the challenge context.", severity: "medium" });
  if (!readme.includes("failures")) findings.push({ code: "missing-keyword-failures", message: "Starter must mention 'failures' in the challenge context.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter must mention 'logging' in the challenge context.", severity: "medium" });
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter must mention 'secure' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "observability-11", check: "starter-readme-keywords" },
  };
};
