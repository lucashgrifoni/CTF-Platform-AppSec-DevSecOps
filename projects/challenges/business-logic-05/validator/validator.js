const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("price")) findings.push({ code: "missing-keyword-price", message: "Starter deve mencionar 'price' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("tampering")) findings.push({ code: "missing-keyword-tampering", message: "Starter deve mencionar 'tampering' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("valida")) findings.push({ code: "missing-keyword-valida", message: "Starter deve mencionar 'valida' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("server")) findings.push({ code: "missing-keyword-server", message: "Starter deve mencionar 'server' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("side")) findings.push({ code: "missing-keyword-side", message: "Starter deve mencionar 'side' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "business-logic-05", check: "starter-readme-keywords" },
  };
};
