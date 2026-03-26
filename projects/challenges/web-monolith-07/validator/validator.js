const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("sql")) findings.push({ code: "missing-keyword-sql", message: "Starter deve mencionar 'sql' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("injection")) findings.push({ code: "missing-keyword-injection", message: "Starter deve mencionar 'injection' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("parametriza")) findings.push({ code: "missing-keyword-parametriza", message: "Starter deve mencionar 'parametriza' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("least")) findings.push({ code: "missing-keyword-least", message: "Starter deve mencionar 'least' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("privilege")) findings.push({ code: "missing-keyword-privilege", message: "Starter deve mencionar 'privilege' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "web-monolith-07", check: "starter-readme-keywords" },
  };
};
