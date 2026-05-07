const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("headers")) findings.push({ code: "missing-keyword-headers", message: "Starter must mention 'headers' in the challenge context.", severity: "medium" });
  if (!readme.includes("security")) findings.push({ code: "missing-keyword-security", message: "Starter must mention 'security' in the challenge context.", severity: "medium" });
  if (!readme.includes("hardening")) findings.push({ code: "missing-keyword-hardening", message: "Starter must mention 'hardening' in the challenge context.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter must mention 'baseline' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "web-monolith-10", check: "starter-readme-keywords" },
  };
};
