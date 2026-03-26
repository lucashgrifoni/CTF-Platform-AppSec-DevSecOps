const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("governan")) findings.push({ code: "missing-keyword-governan", message: "Starter deve mencionar 'governan' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("rastreabilidade")) findings.push({ code: "missing-keyword-rastreabilidade", message: "Starter deve mencionar 'rastreabilidade' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("auditoria")) findings.push({ code: "missing-keyword-auditoria", message: "Starter deve mencionar 'auditoria' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "ai-security-12", check: "starter-readme-keywords" },
  };
};
