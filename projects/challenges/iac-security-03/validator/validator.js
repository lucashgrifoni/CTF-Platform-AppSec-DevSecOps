const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("encryption")) findings.push({ code: "missing-keyword-encryption", message: "Starter deve mencionar 'encryption' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("rest")) findings.push({ code: "missing-keyword-rest", message: "Starter deve mencionar 'rest' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("obrigatoriedade")) findings.push({ code: "missing-keyword-obrigatoriedade", message: "Starter deve mencionar 'obrigatoriedade' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "iac-security-03", check: "starter-readme-keywords" },
  };
};
