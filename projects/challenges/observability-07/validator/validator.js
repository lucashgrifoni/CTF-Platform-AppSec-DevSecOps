const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("sensitive")) findings.push({ code: "missing-keyword-sensitive", message: "Starter deve mencionar 'sensitive' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("actions")) findings.push({ code: "missing-keyword-actions", message: "Starter deve mencionar 'actions' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("alerting")) findings.push({ code: "missing-keyword-alerting", message: "Starter deve mencionar 'alerting' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "observability-07", check: "starter-readme-keywords" },
  };
};
