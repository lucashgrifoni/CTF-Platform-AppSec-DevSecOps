const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("injection")) findings.push({ code: "missing-keyword-injection", message: "Starter deve mencionar 'injection' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("par")) findings.push({ code: "missing-keyword-par", message: "Starter deve mencionar 'par' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("metros")) findings.push({ code: "missing-keyword-metros", message: "Starter deve mencionar 'metros' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("nosql")) findings.push({ code: "missing-keyword-nosql", message: "Starter deve mencionar 'nosql' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("sql")) findings.push({ code: "missing-keyword-sql", message: "Starter deve mencionar 'sql' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "api-security-05", check: "starter-readme-keywords" },
  };
};
