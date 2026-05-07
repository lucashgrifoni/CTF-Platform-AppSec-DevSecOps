const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("log")) findings.push({ code: "missing-keyword-log", message: "Starter must mention 'log' in the challenge context.", severity: "medium" });
  if (!readme.includes("redaction")) findings.push({ code: "missing-keyword-redaction", message: "Starter must mention 'redaction' in the challenge context.", severity: "medium" });
  if (!readme.includes("secrets")) findings.push({ code: "missing-keyword-secrets", message: "Starter must mention 'secrets' in the challenge context.", severity: "medium" });
  if (!readme.includes("pii")) findings.push({ code: "missing-keyword-pii", message: "Starter must mention 'pii' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "observability-01", check: "starter-readme-keywords" },
  };
};
