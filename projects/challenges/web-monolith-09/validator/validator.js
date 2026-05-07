const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("deserializ")) findings.push({ code: "missing-keyword-deserializ", message: "Starter must mention 'deserializ' in the challenge context.", severity: "medium" });
  if (!readme.includes("insecure")) findings.push({ code: "missing-keyword-insecure", message: "Starter must mention 'insecure' in the challenge context.", severity: "medium" });
  if (!readme.includes("type")) findings.push({ code: "missing-keyword-type", message: "Starter must mention 'type' in the challenge context.", severity: "medium" });
  if (!readme.includes("confusion")) findings.push({ code: "missing-keyword-confusion", message: "Starter must mention 'confusion' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "web-monolith-09", check: "starter-readme-keywords" },
  };
};
