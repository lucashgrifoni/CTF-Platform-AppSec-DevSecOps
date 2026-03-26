const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("refund")) findings.push({ code: "missing-keyword-refund", message: "Starter deve mencionar 'refund' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("abuse")) findings.push({ code: "missing-keyword-abuse", message: "Starter deve mencionar 'abuse' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("regras")) findings.push({ code: "missing-keyword-regras", message: "Starter deve mencionar 'regras' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("auditoria")) findings.push({ code: "missing-keyword-auditoria", message: "Starter deve mencionar 'auditoria' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "business-logic-07", check: "starter-readme-keywords" },
  };
};
