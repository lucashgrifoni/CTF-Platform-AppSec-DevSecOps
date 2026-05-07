const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("incident")) findings.push({ code: "missing-keyword-incident", message: "Starter must mention 'incident' in the challenge context.", severity: "medium" });
  if (!readme.includes("response")) findings.push({ code: "missing-keyword-response", message: "Starter must mention 'response' in the challenge context.", severity: "medium" });
  if (!readme.includes("dependency")) findings.push({ code: "missing-keyword-dependency", message: "Starter must mention 'dependency' in the challenge context.", severity: "medium" });
  if (!readme.includes("compromise")) findings.push({ code: "missing-keyword-compromise", message: "Starter must mention 'compromise' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "supply-chain-12", check: "starter-readme-keywords" },
  };
};
