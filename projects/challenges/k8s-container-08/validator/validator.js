const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("runtime")) findings.push({ code: "missing-keyword-runtime", message: "Starter deve mencionar 'runtime' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("readonlyrootfilesystem")) findings.push({ code: "missing-keyword-readonlyrootfilesystem", message: "Starter deve mencionar 'readonlyrootfilesystem' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "k8s-container-08", check: "starter-readme-keywords" },
  };
};
