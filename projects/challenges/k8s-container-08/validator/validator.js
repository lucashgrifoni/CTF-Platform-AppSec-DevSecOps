const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("runtime")) findings.push({ code: "missing-keyword-runtime", message: "Starter must mention 'runtime' in the challenge context.", severity: "medium" });
  if (!readme.includes("readonlyrootfilesystem")) findings.push({ code: "missing-keyword-readonlyrootfilesystem", message: "Starter must mention 'readonlyrootfilesystem' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "k8s-container-08", check: "starter-readme-keywords" },
  };
};
