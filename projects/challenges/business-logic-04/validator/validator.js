const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("limits")) findings.push({ code: "missing-keyword-limits", message: "Starter deve mencionar 'limits' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("per")) findings.push({ code: "missing-keyword-per", message: "Starter deve mencionar 'per' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("user")) findings.push({ code: "missing-keyword-user", message: "Starter deve mencionar 'user' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("quotas")) findings.push({ code: "missing-keyword-quotas", message: "Starter deve mencionar 'quotas' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("burst")) findings.push({ code: "missing-keyword-burst", message: "Starter deve mencionar 'burst' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "business-logic-04", check: "starter-readme-keywords" },
  };
};
