const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("cloud")) findings.push({ code: "missing-keyword-cloud", message: "Starter deve mencionar 'cloud' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter deve mencionar 'logging' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("habilitar")) findings.push({ code: "missing-keyword-habilitar", message: "Starter deve mencionar 'habilitar' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("audit")) findings.push({ code: "missing-keyword-audit", message: "Starter deve mencionar 'audit' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("logs")) findings.push({ code: "missing-keyword-logs", message: "Starter deve mencionar 'logs' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "iac-security-06", check: "starter-readme-keywords" },
  };
};
