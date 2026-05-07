const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("security")) findings.push({ code: "missing-keyword-security", message: "Starter must mention 'security' in the challenge context.", severity: "medium" });
  if (!readme.includes("headers")) findings.push({ code: "missing-keyword-headers", message: "Starter must mention 'headers' in the challenge context.", severity: "medium" });
  if (!readme.includes("for")) findings.push({ code: "missing-keyword-for", message: "Starter must mention 'for' in the challenge context.", severity: "medium" });
  if (!readme.includes("apis")) findings.push({ code: "missing-keyword-apis", message: "Starter must mention 'apis' in the challenge context.", severity: "medium" });
  if (!readme.includes("cache")) findings.push({ code: "missing-keyword-cache", message: "Starter must mention 'cache' in the challenge context.", severity: "medium" });
  if (!readme.includes("store")) findings.push({ code: "missing-keyword-store", message: "Starter must mention 'store' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "api-security-11", check: "starter-readme-keywords" },
  };
};
