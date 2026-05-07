const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("secrets")) findings.push({ code: "missing-keyword-secrets", message: "Starter must mention 'secrets' in the challenge context.", severity: "medium" });
  if (!readme.includes("k8s")) findings.push({ code: "missing-keyword-k8s", message: "Starter must mention 'k8s' in the challenge context.", severity: "medium" });
  if (!readme.includes("avoid")) findings.push({ code: "missing-keyword-avoid", message: "Starter must mention 'avoid' in the challenge context.", severity: "medium" });
  if (!readme.includes("env")) findings.push({ code: "missing-keyword-env", message: "Starter must mention 'env' in the challenge context.", severity: "medium" });
  if (!readme.includes("var")) findings.push({ code: "missing-keyword-var", message: "Starter must mention 'var' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "k8s-container-07", check: "starter-readme-keywords" },
  };
};
