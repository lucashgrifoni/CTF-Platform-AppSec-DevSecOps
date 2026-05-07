const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("pod")) findings.push({ code: "missing-keyword-pod", message: "Starter must mention 'pod' in the challenge context.", severity: "medium" });
  if (!readme.includes("security")) findings.push({ code: "missing-keyword-security", message: "Starter must mention 'security' in the challenge context.", severity: "medium" });
  if (!readme.includes("privileged")) findings.push({ code: "missing-keyword-privileged", message: "Starter must mention 'privileged' in the challenge context.", severity: "medium" });
  if (!readme.includes("hostpath")) findings.push({ code: "missing-keyword-hostpath", message: "Starter must mention 'hostpath' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "k8s-container-05", check: "starter-readme-keywords" },
  };
};
