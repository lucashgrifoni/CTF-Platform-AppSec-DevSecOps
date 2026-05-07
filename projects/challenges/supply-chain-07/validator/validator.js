const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("private")) findings.push({ code: "missing-keyword-private", message: "Starter must mention 'private' in the challenge context.", severity: "medium" });
  if (!readme.includes("registry")) findings.push({ code: "missing-keyword-registry", message: "Starter must mention 'registry' in the challenge context.", severity: "medium" });
  if (!readme.includes("config")) findings.push({ code: "missing-keyword-config", message: "Starter must mention 'config' in the challenge context.", severity: "medium" });
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter must mention 'secure' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "supply-chain-07", check: "starter-readme-keywords" },
  };
};
