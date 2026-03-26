const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("admin")) findings.push({ code: "missing-keyword-admin", message: "Starter deve mencionar 'admin' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("actions")) findings.push({ code: "missing-keyword-actions", message: "Starter deve mencionar 'actions' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("dual")) findings.push({ code: "missing-keyword-dual", message: "Starter deve mencionar 'dual' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("control")) findings.push({ code: "missing-keyword-control", message: "Starter deve mencionar 'control' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter deve mencionar 'logging' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "business-logic-11", check: "starter-readme-keywords" },
  };
};
