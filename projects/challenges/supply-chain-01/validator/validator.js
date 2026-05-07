const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("lockfile")) findings.push({ code: "missing-keyword-lockfile", message: "Starter must mention 'lockfile' in the challenge context.", severity: "medium" });
  if (!readme.includes("hygiene")) findings.push({ code: "missing-keyword-hygiene", message: "Starter must mention 'hygiene' in the challenge context.", severity: "medium" });
  if (!readme.includes("updates")) findings.push({ code: "missing-keyword-updates", message: "Starter must mention 'updates' in the challenge context.", severity: "medium" });
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter must mention 'secure' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "supply-chain-01", check: "starter-readme-keywords" },
  };
};
