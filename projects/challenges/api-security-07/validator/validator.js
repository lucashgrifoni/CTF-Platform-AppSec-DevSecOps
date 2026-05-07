const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("idempot")) findings.push({ code: "missing-keyword-idempot", message: "Starter must mention 'idempot' in the challenge context.", severity: "medium" });
  if (!readme.includes("ency")) findings.push({ code: "missing-keyword-ency", message: "Starter must mention 'ency' in the challenge context.", severity: "medium" });
  if (!readme.includes("replay")) findings.push({ code: "missing-keyword-replay", message: "Starter must mention 'replay' in the challenge context.", severity: "medium" });
  if (!readme.includes("protection")) findings.push({ code: "missing-keyword-protection", message: "Starter must mention 'protection' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "api-security-07", check: "starter-readme-keywords" },
  };
};
