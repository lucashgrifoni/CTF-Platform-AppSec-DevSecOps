const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("csrf")) findings.push({ code: "missing-keyword-csrf", message: "Starter deve mencionar 'csrf' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("prote")) findings.push({ code: "missing-keyword-prote", message: "Starter deve mencionar 'prote' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("fluxo")) findings.push({ code: "missing-keyword-fluxo", message: "Starter deve mencionar 'fluxo' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("tico")) findings.push({ code: "missing-keyword-tico", message: "Starter deve mencionar 'tico' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "web-monolith-05", check: "starter-readme-keywords" },
  };
};
