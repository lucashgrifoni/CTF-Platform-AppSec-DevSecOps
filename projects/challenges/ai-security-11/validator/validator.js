const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("remediation")) findings.push({ code: "missing-keyword-remediation", message: "Starter deve mencionar 'remediation' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("verifica")) findings.push({ code: "missing-keyword-verifica", message: "Starter deve mencionar 'verifica' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("determin")) findings.push({ code: "missing-keyword-determin", message: "Starter deve mencionar 'determin' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("stica")) findings.push({ code: "missing-keyword-stica", message: "Starter deve mencionar 'stica' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "ai-security-11", check: "starter-readme-keywords" },
  };
};
