const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("access")) findings.push({ code: "missing-keyword-access", message: "Starter deve mencionar 'access' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("tiers")) findings.push({ code: "missing-keyword-tiers", message: "Starter deve mencionar 'tiers' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("entitlement")) findings.push({ code: "missing-keyword-entitlement", message: "Starter deve mencionar 'entitlement' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("checks")) findings.push({ code: "missing-keyword-checks", message: "Starter deve mencionar 'checks' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "business-logic-09", check: "starter-readme-keywords" },
  };
};
