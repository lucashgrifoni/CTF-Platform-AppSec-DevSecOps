const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("secrets")) findings.push({ code: "missing-keyword-secrets", message: "Starter deve mencionar 'secrets' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("manager")) findings.push({ code: "missing-keyword-manager", message: "Starter deve mencionar 'manager' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("rota")) findings.push({ code: "missing-keyword-rota", message: "Starter deve mencionar 'rota' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter deve mencionar 'baseline' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "iac-security-11", check: "starter-readme-keywords" },
  };
};
