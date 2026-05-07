const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("release")) findings.push({ code: "missing-keyword-release", message: "Starter must mention 'release' in the challenge context.", severity: "medium" });
  if (!readme.includes("signing")) findings.push({ code: "missing-keyword-signing", message: "Starter must mention 'signing' in the challenge context.", severity: "medium" });
  if (!readme.includes("provenance")) findings.push({ code: "missing-keyword-provenance", message: "Starter must mention 'provenance' in the challenge context.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter must mention 'baseline' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "cicd-security-12", check: "starter-readme-keywords" },
  };
};
