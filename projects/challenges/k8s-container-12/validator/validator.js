const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("cluster")) findings.push({ code: "missing-keyword-cluster", message: "Starter must mention 'cluster' in the challenge context.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter must mention 'baseline' in the challenge context.", severity: "medium" });
  if (!readme.includes("cis")) findings.push({ code: "missing-keyword-cis", message: "Starter must mention 'cis' in the challenge context.", severity: "medium" });
  if (!readme.includes("inspired")) findings.push({ code: "missing-keyword-inspired", message: "Starter must mention 'inspired' in the challenge context.", severity: "medium" });
  if (!readme.includes("checks")) findings.push({ code: "missing-keyword-checks", message: "Starter must mention 'checks' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "k8s-container-12", check: "starter-readme-keywords" },
  };
};
