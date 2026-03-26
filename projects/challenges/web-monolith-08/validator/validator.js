const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("open")) findings.push({ code: "missing-keyword-open", message: "Starter deve mencionar 'open' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("redirect")) findings.push({ code: "missing-keyword-redirect", message: "Starter deve mencionar 'redirect' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("valida")) findings.push({ code: "missing-keyword-valida", message: "Starter deve mencionar 'valida' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("url")) findings.push({ code: "missing-keyword-url", message: "Starter deve mencionar 'url' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "web-monolith-08", check: "starter-readme-keywords" },
  };
};
