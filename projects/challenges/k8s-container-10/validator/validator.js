const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("serviceaccounts")) findings.push({ code: "missing-keyword-serviceaccounts", message: "Starter must mention 'serviceaccounts' in the challenge context.", severity: "medium" });
  if (!readme.includes("automount")) findings.push({ code: "missing-keyword-automount", message: "Starter must mention 'automount' in the challenge context.", severity: "medium" });
  if (!readme.includes("tokens")) findings.push({ code: "missing-keyword-tokens", message: "Starter must mention 'tokens' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "k8s-container-10", check: "starter-readme-keywords" },
  };
};
